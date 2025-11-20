import express from 'express';
import { getAiAdvice } from '../controllers/aiAdvisorController.js';

const router = express.Router();

// Public route - AI advisor chat
router.post('/', getAiAdvice);

export default router;
