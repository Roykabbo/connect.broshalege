import { Prisma } from '@prisma/client';
import { prisma } from '../../shared/database/prisma';
import { BadRequestError, ForbiddenError, NotFoundError } from '../../shared/errors';
import { buildPaginationMeta } from '../../shared/utils/api-response';
import type { ConversationListQuery } from './conversation.validators';

class ConversationService {
  async getOrCreateConversation(userId: string, participantId: string) {
    if (userId === participantId) {
      throw new BadRequestError('Cannot create conversation with yourself');
    }

    // Check if either user has blocked the other
    const block = await prisma.userBlock.findFirst({
      where: {
        OR: [
          { blocker_id: userId, blocked_id: participantId },
          { blocker_id: participantId, blocked_id: userId },
        ],
      },
    });

    if (block) {
      throw new ForbiddenError('Cannot create conversation with this user');
    }

    // Normalize participant order for unique constraint
    const [p1, p2] = [userId, participantId].sort();

    // Try to find existing conversation
    let conversation = await prisma.conversation.findUnique({
      where: {
        participant1_id_participant2_id: {
          participant1_id: p1,
          participant2_id: p2,
        },
      },
      include: {
        participant1: {
          select: { id: true, full_name: true, profile_picture: true, bio: true, location: true, account_type: true },
        },
        participant2: {
          select: { id: true, full_name: true, profile_picture: true, bio: true, location: true, account_type: true },
        },
      },
    });

    if (!conversation) {
      // Verify participant exists
      const participant = await prisma.user.findUnique({
        where: { id: participantId, is_active: true },
      });
      if (!participant) {
        throw new NotFoundError('User');
      }

      conversation = await prisma.conversation.create({
        data: {
          participant1_id: p1,
          participant2_id: p2,
        },
        include: {
          participant1: {
            select: { id: true, full_name: true, profile_picture: true, bio: true, location: true, account_type: true },
          },
          participant2: {
            select: { id: true, full_name: true, profile_picture: true, bio: true, location: true, account_type: true },
          },
        },
      });
    }

    const otherParticipant =
      conversation.participant1.id === userId
        ? conversation.participant2
        : conversation.participant1;

    return {
      id: conversation.id,
      other_participant: otherParticipant,
      last_message: null,
      unread_count: 0,
      last_message_at: conversation.last_message_at,
      created_at: conversation.created_at,
    };
  }

  async getConversations(userId: string, query: ConversationListQuery) {
    const where: Prisma.ConversationWhereInput = {
      OR: [{ participant1_id: userId }, { participant2_id: userId }],
    };

    const [conversations, total] = await Promise.all([
      prisma.conversation.findMany({
        where,
        include: {
          participant1: {
            select: { id: true, full_name: true, profile_picture: true, bio: true, location: true, account_type: true },
          },
          participant2: {
            select: { id: true, full_name: true, profile_picture: true, bio: true, location: true, account_type: true },
          },
          messages: {
            orderBy: { created_at: 'desc' },
            take: 1,
            select: {
              content: true,
              sender_id: true,
              created_at: true,
            },
          },
        },
        orderBy: { last_message_at: 'desc' },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      prisma.conversation.count({ where }),
    ]);

    // Get unread counts per conversation
    const conversationIds = conversations.map((c) => c.id);
    const unreadCounts = await prisma.message.groupBy({
      by: ['conversation_id'],
      where: {
        conversation_id: { in: conversationIds },
        receiver_id: userId,
        is_read: false,
      },
      _count: true,
    });

    const unreadMap = new Map(
      unreadCounts.map((u) => [u.conversation_id, u._count])
    );

    const data = conversations.map((conv) => {
      const otherParticipant =
        conv.participant1.id === userId ? conv.participant2 : conv.participant1;

      return {
        id: conv.id,
        other_participant: otherParticipant,
        last_message: conv.messages[0] || null,
        unread_count: unreadMap.get(conv.id) || 0,
        last_message_at: conv.last_message_at,
        created_at: conv.created_at,
      };
    });

    return { data, meta: buildPaginationMeta(query.page, query.limit, total) };
  }

  async getUnreadCount(userId: string) {
    const count = await prisma.message.count({
      where: {
        receiver_id: userId,
        is_read: false,
      },
    });
    return count;
  }

  async verifyParticipant(conversationId: string, userId: string) {
    const conversation = await prisma.conversation.findUnique({
      where: { id: conversationId },
    });

    if (!conversation) {
      throw new NotFoundError('Conversation');
    }

    if (conversation.participant1_id !== userId && conversation.participant2_id !== userId) {
      throw new ForbiddenError('You are not a participant of this conversation');
    }

    return conversation;
  }
}

export const conversationService = new ConversationService();
