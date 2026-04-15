import { prisma } from '../../shared/database/prisma';
import { getIO } from '../../shared/socket/socket';
import { NotFoundError, ForbiddenError, BadRequestError } from '../../shared/errors';
import { buildPaginationMeta } from '../../shared/utils/api-response';

class GroupPostService {
  async createPost(
    groupId: string,
    authorId: string,
    data: { content: string; is_announcement: boolean; attachments?: string[] }
  ) {
    // Verify user is a member of this group
    const member = await prisma.groupMember.findUnique({
      where: { group_id_user_id: { group_id: groupId, user_id: authorId } },
    });

    // Check if admin of institution (also allowed)
    const group = await prisma.group.findUnique({
      where: { id: groupId },
      include: { institution: { select: { admin_id: true } } },
    });
    if (!group) throw new NotFoundError('Group');

    const isAdmin = group.institution.admin_id === authorId;

    if (!member && !isAdmin) throw new ForbiddenError('You are not a member of this group');

    if (data.is_announcement) {
      if (member?.role !== 'CR' && !isAdmin) {
        throw new ForbiddenError('Only CRs and institution admins can post announcements');
      }
    }

    const post = await prisma.groupPost.create({
      data: {
        group_id: groupId,
        author_id: authorId,
        content: data.content,
        is_announcement: data.is_announcement,
        attachments: data.attachments ?? [],
      },
      include: {
        author: { select: { id: true, full_name: true, profile_picture: true } },
        _count: { select: { comments: true, likes: true } },
      },
    });

    if (data.is_announcement) {
      // Notify all group members except author
      const members = await prisma.groupMember.findMany({
        where: { group_id: groupId, user_id: { not: authorId } },
        select: { user_id: true },
      });

      await prisma.notification.createMany({
        data: members.map(m => ({
          user_id: m.user_id,
          type: 'GROUP_ANNOUNCEMENT' as const,
          title: '📢 New announcement',
          content: data.content.slice(0, 100),
          related_id: post.id,
          related_type: 'GROUP_POST',
        })),
        skipDuplicates: true,
      });

      try {
        const io = getIO();
        io.to(`group:${groupId}`).emit('group:announcement', { post });
      } catch { /* non-fatal */ }
    }

    return post;
  }

  async getGroupPosts(groupId: string, page = 1, limit = 20) {
    const [pinned, posts, total] = await Promise.all([
      prisma.groupPost.findMany({
        where: { group_id: groupId, is_pinned: true },
        include: {
          author: { select: { id: true, full_name: true, profile_picture: true } },
          _count: { select: { comments: true, likes: true } },
        },
        orderBy: { pin_order: 'asc' },
      }),
      prisma.groupPost.findMany({
        where: { group_id: groupId, is_pinned: false },
        include: {
          author: { select: { id: true, full_name: true, profile_picture: true } },
          _count: { select: { comments: true, likes: true } },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { created_at: 'desc' },
      }),
      prisma.groupPost.count({ where: { group_id: groupId, is_pinned: false } }),
    ]);

    return { pinned, posts, meta: buildPaginationMeta(page, limit, total) };
  }

  async pinPost(groupId: string, postId: string, pinOrder: number) {
    if (pinOrder < 1 || pinOrder > 3) throw new BadRequestError('pin_order must be 1, 2, or 3');

    // Verify post belongs to group
    const post = await prisma.groupPost.findFirst({ where: { id: postId, group_id: groupId } });
    if (!post) throw new NotFoundError('Post');

    return prisma.$transaction(async tx => {
      // Unpin current occupant of that slot
      await tx.groupPost.updateMany({
        where: { group_id: groupId, pin_order: pinOrder },
        data: { is_pinned: false, pin_order: null },
      });
      // Pin the target post
      return tx.groupPost.update({
        where: { id: postId },
        data: { is_pinned: true, pin_order: pinOrder },
      });
    });
  }

  async unpinPost(groupId: string, postId: string) {
    const post = await prisma.groupPost.findFirst({ where: { id: postId, group_id: groupId } });
    if (!post) throw new NotFoundError('Post');

    return prisma.groupPost.update({
      where: { id: postId },
      data: { is_pinned: false, pin_order: null },
    });
  }

  async deletePost(groupId: string, postId: string, userId: string) {
    const post = await prisma.groupPost.findFirst({ where: { id: postId, group_id: groupId } });
    if (!post) throw new NotFoundError('Post');

    const group = await prisma.group.findUnique({
      where: { id: groupId },
      include: { institution: { select: { admin_id: true } } },
    });
    const isAdmin = group?.institution.admin_id === userId;
    if (post.author_id !== userId && !isAdmin) {
      throw new ForbiddenError('You can only delete your own posts');
    }

    await prisma.groupPost.delete({ where: { id: postId } });
  }

  async addComment(postId: string, userId: string, content: string) {
    const post = await prisma.groupPost.findUnique({ where: { id: postId } });
    if (!post) throw new NotFoundError('Post');

    // Verify user is a member of the group
    const member = await prisma.groupMember.findUnique({
      where: { group_id_user_id: { group_id: post.group_id, user_id: userId } },
    });
    if (!member) throw new ForbiddenError('You are not a member of this group');

    return prisma.groupComment.create({
      data: { post_id: postId, user_id: userId, content },
      include: { user: { select: { id: true, full_name: true, profile_picture: true } } },
    });
  }

  async toggleLike(postId: string, userId: string) {
    const post = await prisma.groupPost.findUnique({ where: { id: postId } });
    if (!post) throw new NotFoundError('Post');

    const existing = await prisma.groupPostLike.findUnique({
      where: { post_id_user_id: { post_id: postId, user_id: userId } },
    });

    if (existing) {
      await prisma.groupPostLike.delete({ where: { id: existing.id } });
      return { liked: false };
    } else {
      await prisma.groupPostLike.create({ data: { post_id: postId, user_id: userId } });
      return { liked: true };
    }
  }

  async verifyCROrAdmin(groupId: string, userId: string) {
    const group = await prisma.group.findUnique({
      where: { id: groupId },
      include: { institution: { select: { admin_id: true } } },
    });
    if (!group) throw new NotFoundError('Group');

    const isAdmin = group.institution.admin_id === userId;
    if (isAdmin) return;

    const member = await prisma.groupMember.findUnique({
      where: { group_id_user_id: { group_id: groupId, user_id: userId } },
    });
    if (member?.role !== 'CR') throw new ForbiddenError('Only CRs and admins can perform this action');
  }
}

export const groupPostService = new GroupPostService();
