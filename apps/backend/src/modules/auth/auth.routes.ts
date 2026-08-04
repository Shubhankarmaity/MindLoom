import { Router } from 'express';
import { AuthController } from './auth.controller';
import { validate, authenticate } from '../../middleware';
import {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from './auth.validation';

const router = Router();
const controller = new AuthController();

// ──── Public Endpoints ────
router.post('/register', validate(registerSchema), controller.register);
router.post('/login', validate(loginSchema), controller.login);
router.post('/google', controller.googleAuth);
router.post('/refresh', validate(refreshTokenSchema), controller.refreshToken);
router.post('/forgot-password', validate(forgotPasswordSchema), controller.forgotPassword);
router.post('/reset-password', validate(resetPasswordSchema), controller.resetPassword);

// ──── Authenticated Endpoints ────
router.post('/logout', authenticate, controller.logout);
router.get('/me', authenticate, controller.getMe);

export default router;
