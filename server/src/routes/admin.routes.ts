import { Router } from 'express';
import {
  getPlatformStats,
  getPendingApprovals,
  approveCompany,
  approveInvestor,
  approveStudentIdCard,
  getStudentAtsResume,
} from '../controllers/admin.controller';
import { authenticate, requireRole } from '../middleware/auth';

const router = Router();

router.use(authenticate);

// Admin dashboard routes
router.get('/stats', requireRole('ADMIN'), getPlatformStats);
router.get('/pending-approvals', requireRole('ADMIN'), getPendingApprovals);
router.post('/approve-company/:companyId', requireRole('ADMIN'), approveCompany);
router.post('/approve-investor/:investorId', requireRole('ADMIN'), approveInvestor);
router.post('/approve-student/:studentProfileId', requireRole('ADMIN'), approveStudentIdCard);

// ATS Resume
router.get('/student-resume/:studentId?', getStudentAtsResume);

export default router;
