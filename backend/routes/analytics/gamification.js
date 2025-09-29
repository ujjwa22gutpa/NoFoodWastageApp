import express from 'express';
import { 
  getUserBadges, 
  getLeaderboard 
} from '../../controllers/analytics/gamificationController.js';
import { auth as authMiddleware } from '../../middleware/auth.js';

const router = express.Router();

// @route   GET /api/analytics/badges
// @desc    Get user's badges and progress
// @access  Private
router.get('/badges', authMiddleware, getUserBadges);

// @route   GET /api/analytics/leaderboard
// @desc    Get leaderboard rankings
// @access  Private
router.get('/leaderboard', authMiddleware, getLeaderboard);

export default router;