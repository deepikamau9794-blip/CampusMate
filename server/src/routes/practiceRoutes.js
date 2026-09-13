import express from 'express';
import {
  getPracticeQuestions,
  submitPracticeAttempt,
  getStudentPracticeStats
} from '../controllers/practiceController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticateToken);

router.get('/questions', getPracticeQuestions);
router.post('/submit', submitPracticeAttempt);
router.get('/stats', getStudentPracticeStats);

export default router;
