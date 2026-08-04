import { Router } from 'express';
import { AIController } from './ai.controller';
import { validate, authenticate, authorize } from '../../middleware';
import { UserRole } from '@mindloom/shared-types';
import { startConversationSchema, sendMessageSchema } from './ai.validation';

const router = Router();
const controller = new AIController();

router.use(authenticate, authorize(UserRole.PATIENT));

router.post('/conversations', validate(startConversationSchema), controller.createConversation);
router.get('/conversations', controller.getHistory);
router.get('/conversations/:conversationId', controller.getConversation);
router.post('/conversations/:conversationId/messages', validate(sendMessageSchema), controller.sendMessageStream);

export default router;
