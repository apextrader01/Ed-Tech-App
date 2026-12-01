import { Router } from 'express';
import {
  login,
  sendOtp,
  verifyOtp,
  registerStudentStep1,
  completeStudentOnboarding,
  getCurrentUser,
  logout,
} from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.post('/login', login);
router.post('/send-otp', sendOtp);
router.post('/verify-otp', verifyOtp);
router.post('/register-step1', registerStudentStep1);
router.post('/complete-onboarding', authenticate, completeStudentOnboarding);
router.get('/me', authenticate, getCurrentUser);
router.post('/logout', authenticate, logout);

export default router;
