import { Router, type Router as RouterType } from 'express';
import { uploadController } from './upload.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { uploadFiles } from '../../middleware/upload.middleware';
import { MAX_ATTACHMENTS } from '../../shared/constants';

const router: RouterType = Router();

router.post('/single', authenticate, uploadFiles.single('file'), uploadController.uploadSingle);
router.post(
  '/multiple',
  authenticate,
  uploadFiles.array('files', MAX_ATTACHMENTS),
  uploadController.uploadMultiple
);
router.delete('/:fileId', authenticate, uploadController.deleteFile);

export { router as uploadRoutes };
