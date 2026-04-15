import { Prisma, VoteType } from '@prisma/client';
import { prisma } from '../../shared/database/prisma';
import { NotFoundError, ForbiddenError } from '../../shared/errors';
import { buildPaginationMeta } from '../../shared/utils/api-response';
import { uploadService } from '../uploads/upload.service';
import { fileStorage } from '../../shared/utils/file-storage';
import type { CreatePostInput, InstitutionPostsQuery, UserPostsQuery, VotePostInput, CreateCommentInput } from './post.validators';

type FormattedComment = {
  id: string; post_id: string; parent_id: string | null;
  author: { id: string; full_name: string; profile_picture: string | null; account_type: string };
  content: string; upvote_count: number; downvote_count: number; user_vote: string | null;
  replies: FormattedComment[]; created_at: string;
};

class PostService {
  async createPost(authorId: string, data: CreatePostInput, files: Express.Multer.File[] = []) {
    // Verify author has VERIFIED membership in institution
    const membership = await prisma.institutionMembership.findUnique({
      where: {
        user_id_institution_id: {
          user_id: authorId,
          institution_id: data.institution_id,
        },
      },
    });

    if (!membership || membership.status !== 'VERIFIED') {
      throw new ForbiddenError('You must be a verified member of this institution to post');
    }

    // Process file attachments
    let attachmentUrls: string[] = [];
    if (files.length > 0) {
      const fileRecords = await uploadService.createMultipleFileRecords(files, authorId);
      attachmentUrls = fileRecords.map((f) => f.public_url);
    }

    const post = await prisma.post.create({
      data: {
        author_id: authorId,
        institution_id: data.institution_id,
        content: data.content,
        visibility: data.visibility,
        attachments: attachmentUrls,
        published_at: new Date(),
      },
      include: {
        author: {
          select: {
            id: true,
            full_name: true,
            profile_picture: true,
            account_type: true,
          },
        },
      },
    });

    return {
      ...post,
      upvote_count: 0,
      downvote_count: 0,
      comment_count: 0,
      user_vote: null,
    };
  }

  async getInstitutionPosts(institutionId: string, requesterId: string, query: InstitutionPostsQuery) {
    // Verify requester is a verified member OR the institution admin
    const [membership, institution] = await Promise.all([
      prisma.institutionMembership.findUnique({
        where: {
          user_id_institution_id: {
            user_id: requesterId,
            institution_id: institutionId,
          },
        },
      }),
      prisma.institution.findUnique({
        where: { id: institutionId },
        select: { admin_id: true },
      }),
    ]);

    const isAdmin = institution?.admin_id === requesterId;
    const isVerifiedMember = membership?.status === 'VERIFIED';

    if (!isAdmin && !isVerifiedMember) {
      throw new ForbiddenError('You must be a verified member to view posts');
    }

    const where: Prisma.PostWhereInput = {
      institution_id: institutionId,
      published_at: { not: null },
    };

    const [posts, total] = await Promise.all([
      prisma.post.findMany({
        where,
        include: {
          author: {
            select: {
              id: true,
              full_name: true,
              profile_picture: true,
              account_type: true,
            },
          },
          _count: {
            select: {
              comments: true,
            },
          },
        },
        orderBy: [{ is_pinned: 'desc' }, { created_at: 'desc' }],
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      prisma.post.count({ where }),
    ]);

    // Batch-fetch votes for all posts
    const postIds = posts.map((p) => p.id);
    const allVotes = await prisma.vote.findMany({
      where: { post_id: { in: postIds } },
      select: { post_id: true, user_id: true, value: true },
    });

    const data = posts.map(({ _count, ...post }) => {
      const postVotes = allVotes.filter((v) => v.post_id === post.id);
      return {
        ...post,
        upvote_count: postVotes.filter((v) => v.value === 'UPVOTE').length,
        downvote_count: postVotes.filter((v) => v.value === 'DOWNVOTE').length,
        comment_count: _count.comments,
        user_vote: postVotes.find((v) => v.user_id === requesterId)?.value ?? null,
      };
    });

    return { data, meta: buildPaginationMeta(query.page, query.limit, total) };
  }

  async getUserPosts(targetUserId: string, requesterId: string, query: UserPostsQuery) {
    const where: Prisma.PostWhereInput = {
      author_id: targetUserId,
      published_at: { not: null },
    };

    if (query.institution_id) {
      // Verify requester is institution admin OR verified member
      const [institution, membership] = await Promise.all([
        prisma.institution.findUnique({
          where: { id: query.institution_id },
          select: { admin_id: true },
        }),
        prisma.institutionMembership.findUnique({
          where: {
            user_id_institution_id: {
              user_id: requesterId,
              institution_id: query.institution_id,
            },
          },
        }),
      ]);

      const isAdmin = institution?.admin_id === requesterId;
      const isVerifiedMember = membership?.status === 'VERIFIED';

      if (!isAdmin && !isVerifiedMember) {
        throw new ForbiddenError('You must be a verified member to view institution posts');
      }

      where.institution_id = query.institution_id;
    } else {
      // Only show PUBLIC posts
      where.visibility = 'PUBLIC';
    }

    const [posts, total] = await Promise.all([
      prisma.post.findMany({
        where,
        include: {
          author: {
            select: {
              id: true,
              full_name: true,
              profile_picture: true,
              account_type: true,
            },
          },
          _count: {
            select: {
              comments: true,
            },
          },
        },
        orderBy: { created_at: 'desc' },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      prisma.post.count({ where }),
    ]);

    // Batch-fetch votes for all posts
    const postIds = posts.map((p) => p.id);
    const allVotes = await prisma.vote.findMany({
      where: { post_id: { in: postIds } },
      select: { post_id: true, user_id: true, value: true },
    });

    const data = posts.map(({ _count, ...post }) => {
      const postVotes = allVotes.filter((v) => v.post_id === post.id);
      return {
        ...post,
        upvote_count: postVotes.filter((v) => v.value === 'UPVOTE').length,
        downvote_count: postVotes.filter((v) => v.value === 'DOWNVOTE').length,
        comment_count: _count.comments,
        user_vote: postVotes.find((v) => v.user_id === requesterId)?.value ?? null,
      };
    });

    return { data, meta: buildPaginationMeta(query.page, query.limit, total) };
  }

  async deletePost(postId: string, requesterId: string) {
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { author_id: true, institution_id: true, attachments: true },
    });

    if (!post) {
      throw new NotFoundError('Post');
    }

    // Allow deletion if author or institution admin
    if (post.author_id !== requesterId) {
      if (post.institution_id) {
        const institution = await prisma.institution.findUnique({
          where: { id: post.institution_id },
          select: { admin_id: true },
        });
        if (!institution || institution.admin_id !== requesterId) {
          throw new ForbiddenError('You can only delete your own posts');
        }
      } else {
        throw new ForbiddenError('You can only delete your own posts');
      }
    }

    // Clean up attached files from disk
    if (post.attachments && (post.attachments as string[]).length > 0) {
      for (const url of post.attachments as string[]) {
        fileStorage.deleteByPublicUrl(url);
      }
    }

    await prisma.post.delete({ where: { id: postId } });
  }

  async votePost(postId: string, userId: string, value: VoteType) {
    const post = await prisma.post.findUnique({ where: { id: postId }, select: { id: true } });
    if (!post) throw new NotFoundError('Post');

    const existing = await prisma.vote.findUnique({
      where: { user_id_post_id: { user_id: userId, post_id: postId } },
    });

    if (existing?.value === value) {
      // Same vote → toggle off
      await prisma.vote.delete({ where: { user_id_post_id: { user_id: userId, post_id: postId } } });
    } else if (existing) {
      // Different vote → change direction
      await prisma.vote.update({
        where: { user_id_post_id: { user_id: userId, post_id: postId } },
        data: { value },
      });
    } else {
      await prisma.vote.create({ data: { user_id: userId, post_id: postId, value } });
    }

    const [upvote_count, downvote_count, newVote] = await Promise.all([
      prisma.vote.count({ where: { post_id: postId, value: 'UPVOTE' } }),
      prisma.vote.count({ where: { post_id: postId, value: 'DOWNVOTE' } }),
      prisma.vote.findUnique({ where: { user_id_post_id: { user_id: userId, post_id: postId } } }),
    ]);

    return { upvote_count, downvote_count, user_vote: newVote?.value ?? null };
  }

  async getComments(postId: string, requesterId: string) {
    const post = await prisma.post.findUnique({ where: { id: postId }, select: { id: true } });
    if (!post) throw new NotFoundError('Post');

    const authorSelect = { id: true, full_name: true, profile_picture: true, account_type: true } as const;

    const topLevel = await prisma.comment.findMany({
      where: { post_id: postId, parent_id: null },
      include: {
        user: { select: authorSelect },
        replies: {
          include: { user: { select: authorSelect } },
          orderBy: { created_at: 'asc' },
        },
      },
      orderBy: { created_at: 'asc' },
    });

    // Batch-fetch all votes for these comments (top-level + replies)
    const allCommentIds = topLevel.flatMap((c) => [c.id, ...c.replies.map((r) => r.id)]);
    const allVotes = await prisma.vote.findMany({
      where: { comment_id: { in: allCommentIds } },
      select: { comment_id: true, user_id: true, value: true },
    });

    const formatComment = (c: (typeof topLevel)[0] | (typeof topLevel)[0]['replies'][0], replies: typeof topLevel[0]['replies'] = []): FormattedComment => {
      const votes = allVotes.filter((v) => v.comment_id === c.id);
      return {
        id: c.id,
        post_id: postId,
        parent_id: (c as any).parent_id ?? null,
        author: c.user,
        content: c.content,
        upvote_count: votes.filter((v) => v.value === 'UPVOTE').length,
        downvote_count: votes.filter((v) => v.value === 'DOWNVOTE').length,
        user_vote: votes.find((v) => v.user_id === requesterId)?.value ?? null,
        replies: replies.map((r) => formatComment(r)),
        created_at: c.created_at.toISOString(),
      };
    };

    return topLevel.map((c) => formatComment(c, c.replies));
  }

  async createComment(postId: string, userId: string, data: CreateCommentInput) {
    const post = await prisma.post.findUnique({ where: { id: postId }, select: { id: true } });
    if (!post) throw new NotFoundError('Post');

    if (data.parent_id) {
      const parent = await prisma.comment.findUnique({ where: { id: data.parent_id } });
      if (!parent || parent.post_id !== postId) throw new NotFoundError('Parent comment');
      // Only allow one level of nesting
      if (parent.parent_id) throw new ForbiddenError('Cannot reply to a reply');
    }

    const comment = await prisma.comment.create({
      data: { post_id: postId, user_id: userId, content: data.content, parent_id: data.parent_id },
      include: { user: { select: { id: true, full_name: true, profile_picture: true, account_type: true } } },
    });

    return {
      id: comment.id,
      post_id: postId,
      parent_id: comment.parent_id,
      author: comment.user,
      content: comment.content,
      upvote_count: 0,
      downvote_count: 0,
      user_vote: null,
      replies: [],
      created_at: comment.created_at.toISOString(),
    };
  }

  async deleteComment(commentId: string, userId: string) {
    const comment = await prisma.comment.findUnique({ where: { id: commentId }, select: { user_id: true, post_id: true } });
    if (!comment) throw new NotFoundError('Comment');
    if (comment.user_id !== userId) throw new ForbiddenError('You can only delete your own comments');
    await prisma.comment.delete({ where: { id: commentId } });
  }

  async voteComment(commentId: string, userId: string, value: VoteType) {
    const comment = await prisma.comment.findUnique({ where: { id: commentId }, select: { id: true } });
    if (!comment) throw new NotFoundError('Comment');

    const existing = await prisma.vote.findUnique({
      where: { user_id_comment_id: { user_id: userId, comment_id: commentId } },
    });

    if (existing?.value === value) {
      await prisma.vote.delete({ where: { user_id_comment_id: { user_id: userId, comment_id: commentId } } });
    } else if (existing) {
      await prisma.vote.update({
        where: { user_id_comment_id: { user_id: userId, comment_id: commentId } },
        data: { value },
      });
    } else {
      await prisma.vote.create({ data: { user_id: userId, comment_id: commentId, value } });
    }

    const [upvote_count, downvote_count, newVote] = await Promise.all([
      prisma.vote.count({ where: { comment_id: commentId, value: 'UPVOTE' } }),
      prisma.vote.count({ where: { comment_id: commentId, value: 'DOWNVOTE' } }),
      prisma.vote.findUnique({ where: { user_id_comment_id: { user_id: userId, comment_id: commentId } } }),
    ]);

    return { upvote_count, downvote_count, user_vote: newVote?.value ?? null };
  }
}

export const postService = new PostService();
