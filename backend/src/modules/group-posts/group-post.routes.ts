import { Router, type Router as RouterType } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import * as controller from './group-post.controller';

const router: RouterType = Router();

router.get('/groups/:groupId/posts', authenticate, controller.getPosts);
router.post('/groups/:groupId/posts', authenticate, controller.createPost);
router.patch('/groups/:groupId/posts/:postId/pin', authenticate, controller.pinPost);
router.delete('/groups/:groupId/posts/:postId/pin', authenticate, controller.unpinPost);
router.delete('/groups/:groupId/posts/:postId', authenticate, controller.deletePost);
router.post('/groups/:groupId/posts/:postId/comments', authenticate, controller.addComment);
router.post('/groups/:groupId/posts/:postId/like', authenticate, controller.toggleLike);

export { router as groupPostRoutes };
