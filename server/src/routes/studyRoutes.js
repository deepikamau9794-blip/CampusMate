import express from 'express';
import {
  getSubjects,
  getSessions,
  createSession,
  getSessionMessages,
  sendStudyMessage
} from '../controllers/studyController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticateToken);

router.get('/subjects', getSubjects);
router.get('/sessions', getSessions);
router.post('/sessions', createSession);
router.get('/sessions/:sessionId', getSessionMessages);
router.post('/sessions/:sessionId/messages', sendStudyMessage);

export default router;
