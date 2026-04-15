import { Router, type Router as RouterType } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import * as controller from './cr-lounge.controller';

const router: RouterType = Router();

router.get('/cr-lounge/:institutionId', authenticate, controller.getLounge);
router.get('/cr-lounge/:institutionId/messages', authenticate, controller.getMessages);
router.post('/cr-lounge/:institutionId/messages', authenticate, controller.sendMessage);

export { router as crLoungeRoutes };
