import { Router, type Router as RouterType } from 'express';
import { postController } from './post.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { uploadFiles } from '../../middleware/upload.middleware';
import { MAX_ATTACHMENTS } from '../../shared/constants';
import {
  CreatePostSchema,
  InstitutionPostsQuerySchema,
  UserPostsQuerySchema,
  PostIdParamSchema,
  UserIdParamSchema,
  VotePostSchema,
  CreateCommentSchema,
  CommentIdParamSchema,
} from './post.validators';

const router: RouterType = Router();

router.post(
  '/',
  authenticate,
  uploadFiles.array('files', MAX_ATTACHMENTS),
  validate(CreatePostSchema),
  postController.create
);

router.get(
  '/',
  authenticate,
  validate(InstitutionPostsQuerySchema, 'query'),
  postController.getInstitutionPosts
);

router.get(
  '/user/:userId',
  authenticate,
  validate(UserIdParamSchema, 'params'),
  validate(UserPostsQuerySchema, 'query'),
  postController.getUserPosts
);

router.delete(
  '/:postId',
  authenticate,
  validate(PostIdParamSchema, 'params'),
  postController.deletePost
);

router.post(
  '/:postId/vote',
  authenticate,
  validate(PostIdParamSchema, 'params'),
  validate(VotePostSchema),
  postController.votePost
);

router.get(
  '/:postId/comments',
  authenticate,
  validate(PostIdParamSchema, 'params'),
  postController.getComments
);

router.post(
  '/:postId/comments',
  authenticate,
  validate(PostIdParamSchema, 'params'),
  validate(CreateCommentSchema),
  postController.createComment
);

router.delete(
  '/:postId/comments/:commentId',
  authenticate,
  validate(CommentIdParamSchema, 'params'),
  postController.deleteComment
);

router.post(
  '/:postId/comments/:commentId/vote',
  authenticate,
  validate(CommentIdParamSchema, 'params'),
  validate(VotePostSchema),
  postController.voteComment
);

export { router as postRoutes };
