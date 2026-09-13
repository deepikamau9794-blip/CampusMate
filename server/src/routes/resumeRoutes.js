import express from 'express';
import {
  uploadAndAnalyzeResume,
  getResumeHistory,
  getResumeAnalysisById
} from '../controllers/resumeController.js';
import { authenticateToken } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.use(authenticateToken);

router.post('/analyze', upload.single('resume'), uploadAndAnalyzeResume);
router.get('/history', getResumeHistory);
router.get('/:id', getResumeAnalysisById);

export default router;
