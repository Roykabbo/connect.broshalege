import express, { type Express } from 'express';
import path from 'path';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { env } from './config';
import { errorHandler } from './middleware/error.middleware';
import { authRoutes } from './modules/auth/auth.routes';
import { userRoutes } from './modules/users/user.routes';
import { institutionRoutes } from './modules/institutions/institution.routes';
import { membershipRoutes } from './modules/memberships/membership.routes';
import { postRoutes } from './modules/posts/post.routes';
import { uploadRoutes } from './modules/uploads/upload.routes';
import { conversationRoutes } from './modules/conversations/conversation.routes';
import { groupRoutes } from './modules/groups/group.routes';
import { calendarRoutes } from './modules/calendar/calendar.routes';
import { groupPostRoutes } from './modules/group-posts/group-post.routes';
import { crLoungeRoutes } from './modules/cr-lounge/cr-lounge.routes';
import { notificationRoutes } from './modules/notifications/notification.routes';

const app: Express = express();

// Security middleware — allow cross-origin resource loading for uploaded files
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(
  cors({
    origin: env.CORS_ORIGINS.split(','),
    credentials: true,
  })
);

// Parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Logging
if (env.NODE_ENV !== 'test') {
  app.use(morgan(env.NODE_ENV === 'development' ? 'dev' : 'combined'));
}

// Serve uploaded files
app.use('/uploads', express.static(path.resolve(env.UPLOAD_DIR)));

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes
app.use('/v1/auth', authRoutes);
app.use('/v1/users', userRoutes);
app.use('/v1/institutions', institutionRoutes);
app.use('/v1/memberships', membershipRoutes);
app.use('/v1/posts', postRoutes);
app.use('/v1/uploads', uploadRoutes);
app.use('/v1/conversations', conversationRoutes);
app.use('/v1', groupRoutes);
app.use('/v1', calendarRoutes);
app.use('/v1', groupPostRoutes);
app.use('/v1', crLoungeRoutes);
app.use('/v1/notifications', notificationRoutes);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    error: { code: 'NOT_FOUND', message: 'Endpoint not found' },
  });
});

// Global error handler
app.use(errorHandler);

export { app };
