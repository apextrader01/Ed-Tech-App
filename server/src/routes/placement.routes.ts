import { Router } from 'express';
import {
  getDrives,
  getDriveById,
  applyToDrive,
  createDrive,
  getRecruiterDrives,
  getDriveApplicants,
  updateApplicationStatus,
  exportApplicantsCsv,
} from '../controllers/placement.controller';
import { authenticate, requireRole } from '../middleware/auth';

const router = Router();

// Student / Public listing
router.get('/drives', authenticate, getDrives);
router.get('/drives/:id', authenticate, getDriveById);
router.post('/drives/:driveId/apply', authenticate, requireRole('STUDENT'), applyToDrive);

// Recruiter ATS
router.post('/drives', authenticate, requireRole('COMPANY', 'ADMIN'), createDrive);
router.get('/recruiter/my-drives', authenticate, requireRole('COMPANY', 'ADMIN'), getRecruiterDrives);
router.get('/drives/:driveId/applicants', authenticate, requireRole('COMPANY', 'ADMIN'), getDriveApplicants);
router.patch('/applicants/:applicationId/status', authenticate, requireRole('COMPANY', 'ADMIN'), updateApplicationStatus);
router.get('/drives/:driveId/export-csv', authenticate, requireRole('COMPANY', 'ADMIN'), exportApplicantsCsv);

export default router;
