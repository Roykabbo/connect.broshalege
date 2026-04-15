import { Request, Response, NextFunction } from 'express';
import { groupPostService } from './group-post.service';
import { sendSuccess } from '../../shared/utils/api-response';

export const getPosts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { groupId } = req.params as { groupId: string };
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const result = await groupPostService.getGroupPosts(groupId, page, limit);
    sendSuccess(res, { pinned: result.pinned, posts: result.posts }, 200, result.meta);
  } catch (err) {
    next(err);
  }
};

export const createPost = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { groupId } = req.params as { groupId: string };
    const userId = req.user!.sub;
    const { content, is_announcement, attachments } = req.body;
    const post = await groupPostService.createPost(groupId, userId, {
      content,
      is_announcement: Boolean(is_announcement),
      attachments,
    });
    sendSuccess(res, post, 201);
  } catch (err) {
    next(err);
  }
};

export const pinPost = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { groupId, postId } = req.params as { groupId: string; postId: string };
    const userId = req.user!.sub;
    await groupPostService.verifyCROrAdmin(groupId, userId);
    const { pin_order } = req.body;
    const post = await groupPostService.pinPost(groupId, postId, Number(pin_order));
    sendSuccess(res, { post_id: postId, is_pinned: true, pin_order: post.pin_order });
  } catch (err) {
    next(err);
  }
};

export const unpinPost = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { groupId, postId } = req.params as { groupId: string; postId: string };
    const userId = req.user!.sub;
    await groupPostService.verifyCROrAdmin(groupId, userId);
    await groupPostService.unpinPost(groupId, postId);
    sendSuccess(res, { post_id: postId, is_pinned: false });
  } catch (err) {
    next(err);
  }
};

export const deletePost = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { groupId, postId } = req.params as { groupId: string; postId: string };
    const userId = req.user!.sub;
    await groupPostService.deletePost(groupId, postId, userId);
    sendSuccess(res, { message: 'Post deleted.' });
  } catch (err) {
    next(err);
  }
};

export const addComment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { groupId, postId } = req.params as { groupId: string; postId: string };
    const userId = req.user!.sub;
    const { content } = req.body;
    const comment = await groupPostService.addComment(postId, userId, content);
    sendSuccess(res, comment, 201);
  } catch (err) {
    next(err);
  }
};

export const toggleLike = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { groupId, postId } = req.params as { groupId: string; postId: string };
    const userId = req.user!.sub;
    const result = await groupPostService.toggleLike(postId, userId);
    sendSuccess(res, result);
  } catch (err) {
    next(err);
  }
};
