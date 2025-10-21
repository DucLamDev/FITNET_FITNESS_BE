import express from 'express';
import {
  getAllMembers,
  getMemberById,
  createMember,
  updateMember,
  deleteMember,
  getMemberStats
} from '../controllers/memberController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public route - member registration (free trial booking)
router.post('/', createMember);

// Protected routes - require admin authentication
router.get('/stats', protect, getMemberStats);
router.get('/', protect, getAllMembers);

router.route('/:id')
  .get(protect, getMemberById)
  .put(protect, updateMember)
  .delete(protect, deleteMember);

export default router;
