import { Router } from 'express';
import { AssessmentController } from './assessment.controller';
import { validate, authenticate, authorize } from '../../middleware';
import { UserRole } from '@mindloom/shared-types';
import { startSessionSchema, submitAnswersSchema } from './assessment.validation';

const router = Router();
const controller = new AssessmentController();

router.use(authenticate, authorize(UserRole.PATIENT));

router.get('/categories', controller.getCategories);
router.get('/questionnaires/:categoryId', controller.getQuestionnaires);
router.post('/sessions', validate(startSessionSchema), controller.startSession);
router.get('/sessions/:sessionId', controller.getSession);
router.post('/sessions/:sessionId/answers', validate(submitAnswersSchema), controller.submitAnswers);
router.get('/sessions/:sessionId/results', controller.getResult);
router.get('/history', controller.getHistory);

export default router;
