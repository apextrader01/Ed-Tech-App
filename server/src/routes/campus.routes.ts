import { Router } from 'express';
import {
  getCohortRooms,
  getRoomPosts,
  createTopicPost,
  upvotePost,
  addComment,
  getStartupIdeas,
  createStartupIdea,
  applyToStartup,
  reviewTeamApplication,
  endorseStartupIdea,
  getTeamWorkspace,
} from '../controllers/campus.controller';
import { authenticate, requireRole } from '../middleware/auth';

const router = Router();

// Sub-Tab A: Peer Rooms
router.get('/rooms', authenticate, getCohortRooms);
router.get('/rooms/:roomId/posts', authenticate, getRoomPosts);
router.post('/posts', authenticate, createTopicPost);
router.post('/posts/:postId/upvote', authenticate, upvotePost);
router.post('/posts/:postId/comments', authenticate, addComment);

// Sub-Tab B: Startup Idea Launchpad
router.get('/startups', authenticate, getStartupIdeas);
router.post('/startups', authenticate, requireRole('STUDENT'), createStartupIdea);
router.post('/startups/:ideaId/apply', authenticate, requireRole('STUDENT'), applyToStartup);
router.post('/startups/applications/:applicationId/review', authenticate, reviewTeamApplication);
router.post('/startups/:ideaId/endorse', authenticate, requireRole('TUTOR', 'ADMIN'), endorseStartupIdea);
router.get('/startups/:ideaId/workspace', authenticate, getTeamWorkspace);

export default router;
