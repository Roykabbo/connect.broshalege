import { Router, type Router as RouterType } from 'express';
import { membershipController } from './membership.controller';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import {
  CreateMembershipSchema,
  UserMembershipsQuerySchema,
  MembershipIdParamSchema,
  MembershipActionSchema,
} from './membership.validators';

const router: RouterType = Router();

router.post('/', authenticate, validate(CreateMembershipSchema), membershipController.create);

router.get(
  '/',
  authenticate,
  validate(UserMembershipsQuerySchema, 'query'),
  membershipController.getUserMemberships
);

router.patch(
  '/:membershipId',
  authenticate,
  authorize('INSTITUTION'),
  validate(MembershipIdParamSchema, 'params'),
  validate(MembershipActionSchema),
  membershipController.updateMembership
);

router.delete(
  '/:membershipId',
  authenticate,
  authorize('INSTITUTION'),
  validate(MembershipIdParamSchema, 'params'),
  membershipController.removeMember
);

export { router as membershipRoutes };
