import express from 'express';
import {
  getAllMessages,
  createMessage,
  updateMessage,
  deleteMessage
} from '../controllers/contactController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public route - contact form submission
router.post('/', createMessage);

// Protected routes - require admin authentication
router.get('/', protect, getAllMessages);

router.route('/:id')
  .put(protect, updateMessage)
  .delete(protect, deleteMessage);

export default router;
