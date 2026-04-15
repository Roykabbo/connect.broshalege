import { Router, type Router as RouterType } from 'express';
import { institutionController } from './institution.controller';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import {
  CreateInstitutionSchema,
  SearchInstitutionsQuerySchema,
  InstitutionIdParamSchema,
  UpdateStructureSchema,
  UpdateInstitutionSchema,
  InstitutionMembersQuerySchema,
} from './institution.validators';
import { uploadProfilePicture } from '../../middleware/upload.middleware';
import { membershipController } from '../memberships/membership.controller';
import { InstitutionMembershipsQuerySchema } from '../memberships/membership.validators';

const router: RouterType = Router();

// Institution CRUD
router.post(
  '/',
  authenticate,
  authorize('INSTITUTION'),
  validate(CreateInstitutionSchema),
  institutionController.create
);

// /me BEFORE /:institutionId to avoid "me" being parsed as UUID
router.get('/me', authenticate, authorize('INSTITUTION'), institutionController.getMyInstitution);

router.get(
  '/',
  authenticate,
  validate(SearchInstitutionsQuerySchema, 'query'),
  institutionController.search
);

router.get(
  '/:institutionId',
  authenticate,
  validate(InstitutionIdParamSchema, 'params'),
  institutionController.getById
);

router.patch(
  '/:institutionId',
  authenticate,
  authorize('INSTITUTION'),
  validate(InstitutionIdParamSchema, 'params'),
  validate(UpdateInstitutionSchema),
  institutionController.update
);

router.patch(
  '/:institutionId/logo',
  authenticate,
  authorize('INSTITUTION'),
  validate(InstitutionIdParamSchema, 'params'),
  uploadProfilePicture.single('logo'),
  institutionController.updateLogo
);

router.patch(
  '/:institutionId/structure',
  authenticate,
  authorize('INSTITUTION'),
  validate(InstitutionIdParamSchema, 'params'),
  validate(UpdateStructureSchema),
  institutionController.updateStructure
);

// Public members directory (any verified member can access)
router.get(
  '/:institutionId/members',
  authenticate,
  validate(InstitutionIdParamSchema, 'params'),
  validate(InstitutionMembersQuerySchema, 'query'),
  institutionController.getMembers
);

// Institution memberships (cross-module, admin-only)
router.get(
  '/:institutionId/memberships',
  authenticate,
  authorize('INSTITUTION'),
  validate(InstitutionIdParamSchema, 'params'),
  validate(InstitutionMembershipsQuerySchema, 'query'),
  membershipController.getInstitutionMemberships
);

export { router as institutionRoutes };
