import { Router } from 'express';
import {
  getCuratedStartups,
  requestPitchAccess,
  reviewPitchRequest,
  getDealRoom,
  getMicroGrants,
} from '../controllers/investor.controller';
import { authenticate, requireRole } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/startups', getCuratedStartups);
router.post('/startups/:ideaId/request-pitch', requireRole('INVESTOR', 'ADMIN'), requestPitchAccess);
router.post('/pitch-requests/:requestId/review', requireRole('STUDENT'), reviewPitchRequest);
router.get('/startups/:ideaId/deal-room', getDealRoom);
router.get('/micro-grants', getMicroGrants);

export default router;
