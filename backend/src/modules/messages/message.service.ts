import { prisma } from '../../shared/database/prisma';
import { ForbiddenError, NotFoundError } from '../../shared/errors';
import { buildPaginationMeta } from '../../shared/utils/api-response';
import { conversationService } from '../conversations/conversation.service';
import { uploadService } from '../uploads/upload.service';
import { fileStorage } from '../../shared/utils/file-storage';
import { getIO } from '../../shared/socket/socket';
import type { SendMessageInput, MessagesQuery } from '../conversations/conversation.validators';

class MessageService {
  async sendMessage(
    conversationId: string,
    senderId: string,
    data: SendMessageInput,
    files: Express.Multer.File[] = []
  ) {
    // Verify sender is a participant
    const conversation = await conversationService.verifyParticipant(conversationId, senderId);

    const receiverId =
      conversation.participant1_id === senderId
        ? conversation.participant2_id
        : conversation.participant1_id;

    // Check blocks
    const block = await prisma.userBlock.findFirst({
      where: {
        OR: [
          { blocker_id: senderId, blocked_id: receiverId },
          { blocker_id: receiverId, blocked_id: senderId },
        ],
      },
    });

    if (block) {
      throw new ForbiddenError('Cannot send message to this user');
    }

    // Process file attachments
    let attachmentUrls: string[] = [];
    if (files.length > 0) {
      const fileRecords = await uploadService.createMultipleFileRecords(files, senderId);
      attachmentUrls = fileRecords.map((f) => f.public_url);
    }

    // Create message and update conversation in a transaction
    const message = await prisma.$transaction(async (tx) => {
      const msg = await tx.message.create({
        data: {
          conversation_id: conversationId,
          sender_id: senderId,
          receiver_id: receiverId,
          content: data.content,
          attachments: attachmentUrls,
        },
        include: {
          sender: {
            select: {
              id: true,
              full_name: true,
              profile_picture: true,
              bio: true,
              location: true,
              account_type: true,
            },
          },
        },
      });

      await tx.conversation.update({
        where: { id: conversationId },
        data: { last_message_at: new Date() },
      });

      return msg;
    });

    // Emit real-time event to both participants
    const io = getIO();
    io.to(`user:${receiverId}`).emit('message:new', message);
    io.to(`user:${senderId}`).emit('message:new', message);

    return message;
  }

  async getMessages(conversationId: string, userId: string, query: MessagesQuery) {
    // Verify user is a participant
    const conversation = await conversationService.verifyParticipant(conversationId, userId);

    const where = { conversation_id: conversationId };

    // Mark unread messages as read BEFORE fetching, so returned data is up-to-date
    const markResult = await prisma.message.updateMany({
      where: {
        conversation_id: conversationId,
        receiver_id: userId,
        is_read: false,
      },
      data: { is_read: true, read_at: new Date() },
    });

    // Emit read receipt if any messages were marked
    if (markResult.count > 0) {
      const otherUserId =
        conversation.participant1_id === userId
          ? conversation.participant2_id
          : conversation.participant1_id;
      try {
        const io = getIO();
        io.to(`user:${otherUserId}`).emit('messages:read', {
          conversationId,
          readBy: userId,
        });
      } catch {
        // Socket may not be initialized in tests
      }
    }

    const [messages, total] = await Promise.all([
      prisma.message.findMany({
        where,
        include: {
          sender: {
            select: {
              id: true,
              full_name: true,
              profile_picture: true,
              bio: true,
              location: true,
              account_type: true,
            },
          },
        },
        orderBy: { created_at: 'asc' },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      prisma.message.count({ where }),
    ]);

    return { data: messages, meta: buildPaginationMeta(query.page, query.limit, total) };
  }

  async deleteMessage(messageId: string, userId: string) {
    const message = await prisma.message.findUnique({
      where: { id: messageId },
    });

    if (!message) {
      throw new NotFoundError('Message');
    }

    if (message.sender_id !== userId) {
      throw new ForbiddenError('You can only delete your own messages');
    }

    // Clean up attachments
    if (message.attachments && (message.attachments as string[]).length > 0) {
      for (const url of message.attachments as string[]) {
        fileStorage.deleteByPublicUrl(url);
      }
    }

    await prisma.message.delete({ where: { id: messageId } });
  }
}

export const messageService = new MessageService();
