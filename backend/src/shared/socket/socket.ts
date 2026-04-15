import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { env } from '../../config';
import { redis } from '../cache/redis';
import { prisma } from '../database/prisma';
import type { JwtPayload } from '../../middleware/auth.middleware';

let io: Server;

const ONLINE_USERS_KEY = 'online_users';

export function initializeSocket(httpServer: HttpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: env.CORS_ORIGINS.split(','),
      credentials: true,
    },
  });

  // JWT authentication middleware
  io.use((socket: Socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) {
      return next(new Error('Authentication required'));
    }

    try {
      const decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload;
      (socket as any).userId = decoded.sub;
      next();
    } catch {
      return next(new Error('Invalid token'));
    }
  });

  io.on('connection', async (socket: Socket) => {
    const userId = (socket as any).userId as string;

    // Join personal room for direct messages
    socket.join(`user:${userId}`);

    // Auto-join all group rooms the user belongs to
    // Wrapped in try/catch: if Prisma client is mid-regeneration (DLL locked),
    // this query would throw an unhandled rejection and crash the process.
    try {
      const userGroups = await prisma.groupMember.findMany({
        where: { user_id: userId },
        select: { group_id: true },
      });
      userGroups.forEach(g => socket.join(`group:${g.group_id}`));
    } catch {
      // Non-fatal: user won't auto-join group rooms on this connection.
      // Resolve by restarting the backend after `pnpm db:generate` completes.
    }

    // Track online status in Redis
    await redis.sadd(ONLINE_USERS_KEY, userId);

    socket.on('typing:start', ({ conversationId, receiverId }: { conversationId: string; receiverId: string }) => {
      io.to(`user:${receiverId}`).emit('typing:start', { conversationId, userId });
    });

    socket.on('typing:stop', ({ conversationId, receiverId }: { conversationId: string; receiverId: string }) => {
      io.to(`user:${receiverId}`).emit('typing:stop', { conversationId, userId });
    });

    socket.on('messages:read', ({ conversationId }: { conversationId: string }) => {
      // Broadcast read receipt to all rooms (the sender will check if relevant)
      socket.broadcast.emit('messages:read', { conversationId, readBy: userId });
    });

    // Join CR lounge room for a specific institution
    socket.on('join_cr_lounge', async (institutionId: string) => {
      try {
        const crMember = await prisma.groupMember.findFirst({
          where: { user_id: userId, role: 'CR', group: { institution_id: institutionId } },
        });
        const isAdmin = await prisma.institution.findFirst({
          where: { id: institutionId, admin_id: userId },
        });
        if (crMember || isAdmin) {
          const lounge = await prisma.cRLounge.findUnique({ where: { institution_id: institutionId } });
          if (lounge) socket.join(`cr_lounge:${lounge.id}`);
        }
      } catch { /* non-fatal */ }
    });

    socket.on('disconnect', async () => {
      // Check if user has any other connected sockets
      const userRoom = io.sockets.adapter.rooms.get(`user:${userId}`);
      if (!userRoom || userRoom.size === 0) {
        await redis.srem(ONLINE_USERS_KEY, userId);
      }
    });
  });

  console.log('Socket.io initialized');
  return io;
}

export function getIO(): Server {
  if (!io) {
    throw new Error('Socket.io not initialized');
  }
  return io;
}
