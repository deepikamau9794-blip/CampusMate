import express from 'express';
import {
  aiAssistComplaint,
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaintStatus,
  getComplaintStats
} from '../controllers/complaintController.js';
import { authenticateToken } from '../middleware/auth.js';
import { requireRole } from '../middleware/role.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.use(authenticateToken);

router.post('/ai-assist', aiAssistComplaint);
router.post('/', upload.single('image'), createComplaint);
router.get('/', getComplaints);
router.get('/stats', requireRole('ADMIN'), getComplaintStats);
router.get('/:id', getComplaintById);
router.put('/:id/status', requireRole('ADMIN'), updateComplaintStatus);

export default router;
