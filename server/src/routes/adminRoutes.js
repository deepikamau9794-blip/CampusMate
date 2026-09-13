import express from 'express';
import {
  getAdminMetrics,
  getStudentsList
} from '../controllers/adminController.js';
import { authenticateToken } from '../middleware/auth.js';
import { requireRole } from '../middleware/role.js';

const router = express.Router();

router.use(authenticateToken);
router.use(requireRole('ADMIN'));

router.get('/metrics', getAdminMetrics);
router.get('/students', getStudentsList);

export default router;
