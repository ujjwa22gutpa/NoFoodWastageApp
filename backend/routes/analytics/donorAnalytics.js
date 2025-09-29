import express from 'express';
import { 
  getDonorAnalytics, 
  getDonorRanking, 
  getDonationTimeline 
} from '../../controllers/analytics/donorAnalyticsController.js';
import { auth as authMiddleware } from '../../middleware/auth.js';

const router = express.Router();

// @route   GET /api/analytics/donor/stats
// @desc    Get comprehensive donor statistics
// @access  Private
router.get('/donor/stats', authMiddleware, getDonorAnalytics);

// @route   GET /api/analytics/donor/ranking
// @desc    Get donor ranking and leaderboard position
// @access  Private
router.get('/donor/ranking', authMiddleware, getDonorRanking);

// @route   GET /api/analytics/donor/timeline
// @desc    Get donation timeline for charts
// @access  Private
router.get('/donor/timeline', authMiddleware, getDonationTimeline);

export default router;