import Badge from '../../models/Badge.js';
import UserBadge from '../../models/UserBadge.js';
import Donation from '../../models/Donation.js';
import User from '../../models/User.js';

// Get user's badges and progress
const getUserBadges = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get earned badges
    const earnedBadges = await UserBadge.find({ 
      user: userId, 
      'progress.isCompleted': true 
    })
    .populate('badge')
    .sort({ earnedAt: -1 });

    // Get badges in progress
    const inProgressBadges = await UserBadge.find({ 
      user: userId, 
      'progress.isCompleted': false 
    })
    .populate('badge')
    .sort({ 'progress.current': -1 });

    // Get available badges (not yet started)
    const userBadgeIds = await UserBadge.find({ user: userId }).distinct('badge');
    const availableBadges = await Badge.find({ 
      _id: { $nin: userBadgeIds },
      isActive: true 
    });

    // Calculate total points
    const totalPoints = earnedBadges.reduce((sum, userBadge) => 
      sum + userBadge.badge.points, 0
    );

    res.json({
      success: true,
      data: {
        earned: earnedBadges.map(ub => ({
          id: ub.badge._id,
          name: ub.badge.name,
          description: ub.badge.description,
          icon: ub.badge.icon,
          category: ub.badge.category,
          rarity: ub.badge.rarity,
          points: ub.badge.points,
          earnedAt: ub.earnedAt
        })),
        inProgress: inProgressBadges.map(ub => ({
          id: ub.badge._id,
          name: ub.badge.name,
          description: ub.badge.description,
          icon: ub.badge.icon,
          category: ub.badge.category,
          rarity: ub.badge.rarity,
          points: ub.badge.points,
          progress: ub.progress
        })),
        available: availableBadges.map(badge => ({
          id: badge._id,
          name: badge.name,
          description: badge.description,
          icon: badge.icon,
          category: badge.category,
          rarity: badge.rarity,
          points: badge.points,
          criteria: badge.criteria
        })),
        summary: {
          totalEarned: earnedBadges.length,
          totalInProgress: inProgressBadges.length,
          totalAvailable: availableBadges.length,
          totalPoints,
          level: calculateUserLevel(totalPoints)
        }
      }
    });

  } catch (error) {
    console.error('Error fetching user badges:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch badges',
      error: error.message
    });
  }
};

// Check and update badge progress for a user
const updateBadgeProgress = async (userId, donation = null) => {
  try {
    // Get user's donation statistics
    const userStats = await calculateUserStats(userId);
    
    // Get all active badges
    const allBadges = await Badge.find({ isActive: true });
    
    const badgeUpdates = [];

    for (const badge of allBadges) {
      // Check if user already has this badge
      let userBadge = await UserBadge.findOne({ user: userId, badge: badge._id });
      
      if (!userBadge) {
        // Create new badge progress entry
        userBadge = new UserBadge({
          user: userId,
          badge: badge._id,
          progress: {
            current: 0,
            target: badge.criteria.value,
            isCompleted: false
          }
        });
      }

      // Skip if already completed
      if (userBadge.progress.isCompleted) continue;

      // Calculate current progress based on badge criteria
      let currentProgress = 0;
      
      switch (badge.criteria.type) {
        case 'donation_count':
          currentProgress = userStats.totalDonations;
          break;
        case 'total_weight':
          currentProgress = userStats.totalWeight;
          break;
        case 'total_meals':
          currentProgress = userStats.totalMeals;
          break;
        case 'category_donations':
          if (badge.criteria.additional?.category) {
            currentProgress = userStats.categoryStats[badge.criteria.additional.category] || 0;
          }
          break;
        case 'consecutive_days':
          currentProgress = await calculateConsecutiveDonationDays(userId);
          break;
        default:
          currentProgress = 0;
      }

      // Update progress
      userBadge.progress.current = currentProgress;
      
      // Check if badge is completed
      if (currentProgress >= badge.criteria.value && !userBadge.progress.isCompleted) {
        userBadge.progress.isCompleted = true;
        userBadge.earnedAt = new Date();
        
        badgeUpdates.push({
          badge: badge,
          newlyEarned: true
        });
      }

      await userBadge.save();
    }

    return badgeUpdates;

  } catch (error) {
    console.error('Error updating badge progress:', error);
    return [];
  }
};

// Get leaderboard data
const getLeaderboard = async (req, res) => {
  try {
    const { type = 'meals', period = 'all', limit = 50 } = req.query;
    
    let matchStage = {};
    
    // Add period filter
    if (period !== 'all') {
      const now = new Date();
      let startDate;
      
      switch (period) {
        case 'monthly':
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
          break;
        case 'weekly':
          startDate = new Date(now.setDate(now.getDate() - 7));
          break;
        default:
          startDate = new Date(0); // All time
      }
      
      matchStage.dateCreated = { $gte: startDate };
    }

    // Build aggregation pipeline based on leaderboard type
    let groupStage, sortStage;
    
    switch (type) {
      case 'donations':
        groupStage = {
          _id: '$donor',
          score: { $sum: 1 },
          totalWeight: { $sum: '$weight' },
          totalMeals: { 
            $sum: { 
              $ifNull: ['$estimatedMeals', { $floor: { $divide: ['$weight', 0.5] } }] 
            } 
          }
        };
        sortStage = { score: -1 };
        break;
      case 'weight':
        groupStage = {
          _id: '$donor',
          score: { $sum: '$weight' },
          totalDonations: { $sum: 1 },
          totalMeals: { 
            $sum: { 
              $ifNull: ['$estimatedMeals', { $floor: { $divide: ['$weight', 0.5] } }] 
            } 
          }
        };
        sortStage = { score: -1 };
        break;
      case 'meals':
      default:
        groupStage = {
          _id: '$donor',
          score: { 
            $sum: { 
              $ifNull: ['$estimatedMeals', { $floor: { $divide: ['$weight', 0.5] } }] 
            } 
          },
          totalDonations: { $sum: 1 },
          totalWeight: { $sum: '$weight' }
        };
        sortStage = { score: -1 };
    }

    const leaderboard = await Donation.aggregate([
      { $match: matchStage },
      { $group: groupStage },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'donorInfo'
        }
      },
      { $unwind: '$donorInfo' },
      {
        $project: {
          donorId: '$_id',
          name: '$donorInfo.name',
          email: '$donorInfo.email',
          score: 1,
          totalDonations: { $ifNull: ['$totalDonations', '$score'] },
          totalWeight: { $ifNull: ['$totalWeight', '$score'] },
          totalMeals: { $ifNull: ['$totalMeals', '$score'] },
          joinedAt: '$donorInfo.createdAt'
        }
      },
      { $sort: sortStage },
      { $limit: parseInt(limit) }
    ]);

    // Add rankings
    const rankedLeaderboard = leaderboard.map((entry, index) => ({
      ...entry,
      rank: index + 1
    }));

    // Find current user's position if not in top results
    const currentUserId = req.user.id;
    const currentUserEntry = rankedLeaderboard.find(entry => 
      entry.donorId.toString() === currentUserId
    );

    let currentUserRank = null;
    if (!currentUserEntry && req.user.id) {
      // Get user's rank if not in top results
      const userStats = await calculateUserStats(currentUserId, matchStage);
      const userScore = type === 'donations' ? userStats.totalDonations :
                      type === 'weight' ? userStats.totalWeight :
                      userStats.totalMeals;

      const higherScoreCount = await Donation.aggregate([
        { $match: matchStage },
        { $group: groupStage },
        { $match: { score: { $gt: userScore } } },
        { $count: 'count' }
      ]);

      currentUserRank = (higherScoreCount[0]?.count || 0) + 1;
    }

    res.json({
      success: true,
      data: {
        leaderboard: rankedLeaderboard,
        type,
        period,
        currentUser: currentUserEntry || {
          rank: currentUserRank,
          donorId: currentUserId
        },
        totalEntries: rankedLeaderboard.length,
        lastUpdated: new Date()
      }
    });

  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch leaderboard',
      error: error.message
    });
  }
};

// Initialize default badges
const initializeDefaultBadges = async () => {
  try {
    const defaultBadges = [
      // Milestone badges
      {
        name: 'First Steps',
        description: 'Made your first donation',
        icon: '🌱',
        category: 'milestone',
        criteria: { type: 'donation_count', value: 1 },
        rarity: 'common',
        points: 10
      },
      {
        name: 'Generous Spirit',
        description: 'Made 10 donations',
        icon: '❤️',
        category: 'milestone',
        criteria: { type: 'donation_count', value: 10 },
        rarity: 'uncommon',
        points: 25
      },
      {
        name: 'Community Champion',
        description: 'Made 50 donations',
        icon: '🏆',
        category: 'milestone',
        criteria: { type: 'donation_count', value: 50 },
        rarity: 'rare',
        points: 100
      },
      // Impact badges
      {
        name: 'Meal Provider',
        description: 'Provided 100 meals',
        icon: '🍽️',
        category: 'impact',
        criteria: { type: 'total_meals', value: 100 },
        rarity: 'uncommon',
        points: 50
      },
      {
        name: 'Community Feeder',
        description: 'Provided 500 meals',
        icon: '🍲',
        category: 'impact',
        criteria: { type: 'total_meals', value: 500 },
        rarity: 'rare',
        points: 150
      },
      // Weight badges
      {
        name: 'Heavy Lifter',
        description: 'Donated 100kg of food',
        icon: '💪',
        category: 'impact',
        criteria: { type: 'total_weight', value: 100 },
        rarity: 'uncommon',
        points: 75
      }
    ];

    for (const badgeData of defaultBadges) {
      await Badge.findOneAndUpdate(
        { name: badgeData.name },
        badgeData,
        { upsert: true, new: true }
      );
    }

    console.log('Default badges initialized successfully');
  } catch (error) {
    console.error('Error initializing default badges:', error);
  }
};

// Helper functions
async function calculateUserStats(userId, dateFilter = {}) {
  const donations = await Donation.find({ 
    donor: userId,
    ...dateFilter 
  });

  const stats = {
    totalDonations: donations.length,
    totalWeight: donations.reduce((sum, d) => sum + d.weight, 0),
    totalMeals: donations.reduce((sum, d) => sum + (d.estimatedMeals || Math.floor(d.weight / 0.5)), 0),
    categoryStats: {}
  };

  // Calculate category statistics
  donations.forEach(donation => {
    const category = donation.foodCategory;
    stats.categoryStats[category] = (stats.categoryStats[category] || 0) + 1;
  });

  return stats;
}

async function calculateConsecutiveDonationDays(userId) {
  const donations = await Donation.find({ donor: userId })
    .sort({ dateCreated: -1 })
    .select('dateCreated');

  if (donations.length === 0) return 0;

  let consecutiveDays = 1;
  let currentDate = new Date(donations[0].dateCreated);
  currentDate.setHours(0, 0, 0, 0);

  for (let i = 1; i < donations.length; i++) {
    const donationDate = new Date(donations[i].dateCreated);
    donationDate.setHours(0, 0, 0, 0);

    const dayDifference = (currentDate - donationDate) / (1000 * 60 * 60 * 24);

    if (dayDifference === 1) {
      consecutiveDays++;
      currentDate = donationDate;
    } else if (dayDifference > 1) {
      break;
    }
    // If dayDifference === 0, it's the same day, continue without incrementing
  }

  return consecutiveDays;
}

function calculateUserLevel(points) {
  if (points < 50) return 1;
  if (points < 150) return 2;
  if (points < 300) return 3;
  if (points < 500) return 4;
  if (points < 750) return 5;
  return Math.floor(6 + (points - 750) / 250);
}

export {
  getUserBadges,
  updateBadgeProgress,
  getLeaderboard,
  initializeDefaultBadges
};