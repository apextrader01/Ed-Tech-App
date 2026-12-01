import { Router } from 'express';
import {
  getCourses,
  getCourseById,
  updateWatchProgress,
  createCourse,
  addCourseModule,
  addLecture,
  getLiveSession,
  createLiveSession,
  startLiveSession,
  endLiveSessionAndSyncVod,
} from '../controllers/course.controller';
import { authenticate, requireRole } from '../middleware/auth';

const router = Router();

// Public / Authenticated catalog browsing
router.get('/', getCourses);
router.get('/:id', getCourseById);
router.post('/progress', authenticate, updateWatchProgress);

// Tutor course authoring
router.post('/', authenticate, requireRole('TUTOR', 'ADMIN'), createCourse);
router.post('/:courseId/modules', authenticate, requireRole('TUTOR', 'ADMIN'), addCourseModule);
router.post('/modules/:moduleId/lectures', authenticate, requireRole('TUTOR', 'ADMIN'), addLecture);

// Live classroom endpoints
router.get('/live/:sessionId', authenticate, getLiveSession);
router.post('/live/schedule', authenticate, requireRole('TUTOR', 'ADMIN'), createLiveSession);
router.post('/live/:sessionId/start', authenticate, requireRole('TUTOR', 'ADMIN'), startLiveSession);
router.post('/live/:sessionId/end-sync', authenticate, requireRole('TUTOR', 'ADMIN'), endLiveSessionAndSyncVod);

export default router;
