import { Router } from 'express';
import {
  getAssessmentTests,
  getTestDetails,
  submitAssessmentAttempt,
} from '../controllers/assessment.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', getAssessmentTests);
router.get('/:id', getTestDetails);
router.post('/:id/submit', submitAssessmentAttempt);

export default router;
