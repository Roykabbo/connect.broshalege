import { Request, Response, NextFunction } from 'express';
import { postService } from './post.service';
import { sendSuccess } from '../../shared/utils/api-response';

class PostController {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const files = (req.files as Express.Multer.File[]) || [];
      const post = await postService.createPost(req.user!.sub, req.body, files);
      sendSuccess(res, post, 201);
    } catch (error) {
      next(error);
    }
  }

  async getInstitutionPosts(req: Request, res: Response, next: NextFunction) {
    try {
      const { institution_id, ...query } = req.query as any;
      const { data, meta } = await postService.getInstitutionPosts(
        institution_id,
        req.user!.sub,
        { institution_id, ...query }
      );
      sendSuccess(res, data, 200, meta);
    } catch (error) {
      next(error);
    }
  }

  async getUserPosts(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.params.userId as string;
      const { data, meta } = await postService.getUserPosts(
        userId,
        req.user!.sub,
        req.query as any
      );
      sendSuccess(res, data, 200, meta);
    } catch (error) {
      next(error);
    }
  }

  async deletePost(req: Request, res: Response, next: NextFunction) {
    try {
      await postService.deletePost(req.params.postId as string, req.user!.sub);
      sendSuccess(res, null, 204);
    } catch (error) {
      next(error);
    }
  }

  async votePost(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await postService.votePost(req.params.postId as string, req.user!.sub, req.body.value);
      sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }

  async getComments(req: Request, res: Response, next: NextFunction) {
    try {
      const comments = await postService.getComments(req.params.postId as string, req.user!.sub);
      sendSuccess(res, comments);
    } catch (error) {
      next(error);
    }
  }

  async createComment(req: Request, res: Response, next: NextFunction) {
    try {
      const comment = await postService.createComment(req.params.postId as string, req.user!.sub, req.body);
      sendSuccess(res, comment, 201);
    } catch (error) {
      next(error);
    }
  }

  async deleteComment(req: Request, res: Response, next: NextFunction) {
    try {
      await postService.deleteComment(req.params.commentId as string, req.user!.sub);
      sendSuccess(res, null, 204);
    } catch (error) {
      next(error);
    }
  }

  async voteComment(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await postService.voteComment(req.params.commentId as string, req.user!.sub, req.body.value);
      sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }
}

export const postController = new PostController();
