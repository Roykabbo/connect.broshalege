import { Router, type Router as RouterType } from 'express';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import * as controller from './group.controller';
import {
  AssignCRSchema,
  GroupsQuerySchema,
  GroupMembersQuerySchema,
} from './group.validators';

const router: RouterType = Router();

// Institution groups list (nested under institutions)
router.get(
  '/institutions/:institutionId/groups',
  authenticate,
  validate(GroupsQuerySchema, 'query'),
  controller.getInstitutionGroups
);

// Student's own group (must be before /:groupId to avoid "me" being parsed as UUID)
router.get('/groups/me', authenticate, controller.getMyGroup);

// Group detail
router.get('/groups/:groupId', authenticate, controller.getGroup);

// Group members
router.get(
  '/groups/:groupId/members',
  authenticate,
  validate(GroupMembersQuerySchema, 'query'),
  controller.getGroupMembers
);

// CR management (institution admin only)
router.patch(
  '/groups/:groupId/assign-cr',
  authenticate,
  authorize('INSTITUTION'),
  validate(AssignCRSchema),
  controller.assignCR
);

router.patch(
  '/groups/:groupId/remove-cr',
  authenticate,
  authorize('INSTITUTION'),
  controller.removeCR
);

router.patch(
  '/groups/:groupId/archive',
  authenticate,
  authorize('INSTITUTION'),
  controller.archiveGroup
);

export { router as groupRoutes };
