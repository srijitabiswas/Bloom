import { Router } from 'express';
import { authLimiter } from '../middleware/rateLimiters.js';
import { validateBody } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from '../validators/authValidators.js';
import {
  register,
  login,
  logout,
  refresh,
  me,
  verifyEmail,
  forgotPassword,
  resetPassword,
  startGuestSession,
} from '../controllers/authController.js';

const router = Router();

router.post('/guest', authLimiter, startGuestSession);
router.post('/register', authLimiter, validateBody(registerSchema), register);
router.post('/login', authLimiter, validateBody(loginSchema), login);
router.post('/logout', logout);
router.post('/refresh', refresh);
router.get('/me', requireAuth, me);
router.post('/verify-email/:token', verifyEmail);
router.post('/forgot-password', authLimiter, validateBody(forgotPasswordSchema), forgotPassword);
router.post('/reset-password/:token', validateBody(resetPasswordSchema), resetPassword);

export default router;
