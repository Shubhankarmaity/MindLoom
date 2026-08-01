import { Router } from 'express';
import { PatientController } from './patient.controller';
import { validate, authenticate, authorize } from '../../middleware';
import { UserRole } from '@psychoai/shared-types';
import { updateProfileSchema, recordConsentSchema, deleteAccountSchema } from './patient.validation';

const router = Router();
const controller = new PatientController();

// All patient endpoints require patient role authentication
router.use(authenticate, authorize(UserRole.PATIENT));

router.get('/profile', controller.getProfile);
router.put('/profile', validate(updateProfileSchema), controller.updateProfile);
router.post('/consent', validate(recordConsentSchema), controller.recordConsent);
router.get('/dashboard', controller.getDashboard);
router.delete('/account', validate(deleteAccountSchema), controller.deleteAccount);

export default router;
