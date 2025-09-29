import Donation from '../../models/Donation.js';
import User from '../../models/User.js';
import Badge from '../../models/Badge.js';

// Get comprehensive donor analytics
const getDonorAnalytics = async (req, res) => {
  try {
    const userId = req.user.id;
    console.log('📊 Analytics request for user:', userId);
    
    const today = new Date();
    const currentMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);

    console.log('📅 Current month start:', currentMonth);
    
    // Get all donations for this donor
    console.log('🔍 Debug: About to query donations with userId:', userId, 'type:', typeof userId);
    console.log('🔍 Debug: Database name:', Donation.db.databaseName);
    console.log('🔍 Debug: Collection name:', Donation.collection.name);
    
    const allDonations = await Donation.find({ donorId: userId }).sort({ dateCreated: -1 });
    console.log(`📈 Found ${allDonations.length} donations for user ${userId}`);
    console.log("All donations: ",allDonations)
    
    if (allDonations.length > 0) {
      console.log('📋 Sample donation:', {
        id: allDonations[0]._id,
        donorId: allDonations[0].donorId,
        impact: allDonations[0].impact,
        foodType: allDonations[0].foodType,
        quantity: allDonations[0].quantity
      });
      
      // Log all donations found by Mongoose
      console.log('🔍 All donations found by Mongoose:');
      allDonations.forEach((d, i) => {
        console.log(`  ${i+1}. ID: ${d._id}, Quantity: ${d.quantity}, Impact: ${JSON.stringify(d.impact)}`);
      });
    } else {
      console.log('🔍 No donations found, debugging query...');
      // Debug: check what's in the database
      const allDbDonations = await Donation.find({}).limit(5);
      console.log('📊 Sample donations in DB:', allDbDonations.map(d => ({
        id: d._id,
        donorId: d.donorId,
        foodType: d.foodType
      })));
    }
    
    // Monthly donations
    const monthlyDonations = allDonations.filter(donation => 
      donation.createdAt >= currentMonth
    );
    
    // Previous month donations for comparison
    const previousMonthDonations = allDonations.filter(donation => 
      donation.createdAt >= lastMonth && donation.createdAt < currentMonth
    );

    // Calculate statistics
    const stats = {
      allTime: {
        totalDonations: allDonations.length,
        totalWeight: allDonations.reduce((sum, d) => sum + (d.impact?.estimatedKg || 0), 0),
        totalMeals: allDonations.reduce((sum, d) => sum + (d.impact?.estimatedMeals || 0), 0),
        totalValue: allDonations.reduce((sum, d) => sum + (d.impact?.estimatedValue || 0), 0),
        categories: {}
      },
      monthly: {
        totalDonations: monthlyDonations.length,
        totalWeight: monthlyDonations.reduce((sum, d) => sum + (d.impact?.estimatedKg || 0), 0),
        totalMeals: monthlyDonations.reduce((sum, d) => sum + (d.impact?.estimatedMeals || 0), 0),
        totalValue: monthlyDonations.reduce((sum, d) => sum + (d.impact?.estimatedValue || 0), 0),
        categories: {}
      },
      trends: {
        donationChange: calculatePercentageChange(
          monthlyDonations.length, 
          previousMonthDonations.length
        ),
        weightChange: calculatePercentageChange(
          monthlyDonations.reduce((sum, d) => sum + (d.impact?.estimatedKg || 0), 0),
          previousMonthDonations.reduce((sum, d) => sum + (d.impact?.estimatedKg || 0), 0)
        ),
        mealChange: calculatePercentageChange(
          monthlyDonations.reduce((sum, d) => sum + (d.impact?.estimatedMeals || 0), 0),
          previousMonthDonations.reduce((sum, d) => sum + (d.impact?.estimatedMeals || 0), 0)
        )
      }
    };

    // Calculate category breakdowns
    allDonations.forEach(donation => {
      const category = donation.foodCategory || donation.foodType || 'Other';
      if (!stats.allTime.categories[category]) {
        stats.allTime.categories[category] = { count: 0, weight: 0, meals: 0 };
      }
      stats.allTime.categories[category].count++;
      stats.allTime.categories[category].weight += (donation.impact?.estimatedKg || 0);
      stats.allTime.categories[category].meals += (donation.impact?.estimatedMeals || 0);
    });

    monthlyDonations.forEach(donation => {
      const category = donation.foodCategory || donation.foodType || 'Other';
      if (!stats.monthly.categories[category]) {
        stats.monthly.categories[category] = { count: 0, weight: 0, meals: 0 };
      }
      stats.monthly.categories[category].count++;
      stats.monthly.categories[category].weight += (donation.impact?.estimatedKg || 0);
      stats.monthly.categories[category].meals += (donation.impact?.estimatedMeals || 0);
    });

    // Get recent donations for activity feed
    const recentDonations = allDonations.slice(0, 10).map(donation => ({
      id: donation._id,
      foodType: donation.foodType,
      quantity: donation.quantity,
      weight: donation.impact?.estimatedKg || 0,
      status: donation.status,
      dateCreated: donation.dateCreated,
      estimatedMeals: donation.impact?.estimatedMeals || 0
    }));

    // Calculate ranking data for the current donor
    console.log('🏆 Calculating donor rankings...');
    let rankingData = {
      currentRank: 'N/A',
      cityRank: 'N/A',
      totalDonors: 0,
      percentile: 0
    };

    try {
      // Get all donors with their donation stats for overall ranking
      const donorStats = await Donation.aggregate([
        {
          $group: {
            _id: '$donorId',
            totalDonations: { $sum: 1 },
            totalWeight: { $sum: '$impact.estimatedKg' },
            totalMeals: { $sum: '$impact.estimatedMeals' },
            lastDonation: { $max: '$dateCreated' }
          }
        },
        {
          $lookup: {
            from: 'users',
            localField: '_id',
            foreignField: '_id',
            as: 'donorInfo'
          }
        },
        {
          $unwind: '$donorInfo'
        },
        {
          $project: {
            donorId: '$_id',
            name: '$donorInfo.name',
            email: '$donorInfo.email',
            location: '$donorInfo.location',
            totalDonations: 1,
            totalWeight: 1,
            totalMeals: 1,
            lastDonation: 1
          }
        },
        {
          $sort: { totalMeals: -1 }
        }
      ]);

      console.log(`📊 Found ${donorStats.length} donors for ranking`);

      // Find current donor's overall position
      const currentDonorIndex = donorStats.findIndex(donor => 
        donor.donorId.toString() === userId
      );

      if (currentDonorIndex !== -1) {
        rankingData.currentRank = currentDonorIndex + 1;
        rankingData.totalDonors = donorStats.length;
        rankingData.percentile = Math.round((1 - currentDonorIndex / donorStats.length) * 100);

        // Calculate city ranking based on donation cities
        // Get all donations for current user to find their most common city
        const userDonations = await Donation.find({ donorId: userId });
        if (userDonations.length > 0) {
          // Find the most common city from user's donations
          const cityCounts = {};
          userDonations.forEach(donation => {
            if (donation.location?.city) {
              const city = donation.location.city.toLowerCase().trim();
              cityCounts[city] = (cityCounts[city] || 0) + 1;
            }
          });
          
          // Get the most frequently used city
          const userCity = Object.keys(cityCounts).reduce((a, b) => 
            cityCounts[a] > cityCounts[b] ? a : b, Object.keys(cityCounts)[0]
          );
          
          if (userCity) {
            console.log(`🏙️ User's primary city: ${userCity}`);
            
            // Get city-specific ranking using aggregation
            const cityRankingStats = await Donation.aggregate([
              {
                // Match donations from the same city
                $match: {
                  'location.city': { $regex: new RegExp(`^${userCity}$`, 'i') }
                }
              },
              {
                $group: {
                  _id: '$donorId',
                  totalDonations: { $sum: 1 },
                  totalWeight: { $sum: '$impact.estimatedKg' },
                  totalMeals: { $sum: '$impact.estimatedMeals' },
                  lastDonation: { $max: '$dateCreated' }
                }
              },
              {
                $lookup: {
                  from: 'users',
                  localField: '_id',
                  foreignField: '_id',
                  as: 'donorInfo'
                }
              },
              {
                $unwind: '$donorInfo'
              },
              {
                $project: {
                  donorId: '$_id',
                  name: '$donorInfo.name',
                  email: '$donorInfo.email',
                  totalDonations: 1,
                  totalWeight: 1,
                  totalMeals: 1,
                  lastDonation: 1
                }
              },
              {
                $sort: { totalMeals: -1 }
              }
            ]);
            
            // Find current donor's position in city ranking
            const cityDonorIndex = cityRankingStats.findIndex(donor => 
              donor.donorId.toString() === userId
            );
            
            if (cityDonorIndex !== -1) {
              rankingData.cityRank = cityDonorIndex + 1;
              console.log(`🏆 City ranking: #${rankingData.cityRank} in ${userCity}`);
            }
          }
        }

        console.log('🏆 Ranking calculated:', rankingData);
      } else {
        console.log('⚠️ Current donor not found in rankings');
      }
    } catch (rankingError) {
      console.error('Error calculating rankings:', rankingError);
      // Keep default ranking values
    }

    res.json({
      success: true,
      data: {
        statistics: stats,
        ranking: rankingData,
        recentDonations,
        lastUpdated: new Date()
      }
    });

  } catch (error) {
    console.error('Error fetching donor analytics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch analytics data',
      error: error.message
    });
  }
};

// Get donor ranking and position
const getDonorRanking = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Get all donors with their donation stats
    const donorStats = await Donation.aggregate([
      {
        $group: {
          _id: '$donorId',
          totalDonations: { $sum: 1 },
          totalWeight: { $sum: '$impact.estimatedKg' },
          totalMeals: { $sum: '$impact.estimatedMeals' },
          lastDonation: { $max: '$dateCreated' }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'donorInfo'
        }
      },
      {
        $unwind: '$donorInfo'
      },
      {
        $project: {
          donorId: '$_id',
          name: '$donorInfo.name',
          email: '$donorInfo.email',
          totalDonations: 1,
          totalWeight: 1,
          totalMeals: 1,
          lastDonation: 1
        }
      },
      {
        $sort: { totalMeals: -1 }
      }
    ]);

    // Find current donor's position
    const currentDonorIndex = donorStats.findIndex(donor => 
      donor.donorId.toString() === userId
    );

    const currentDonorRank = currentDonorIndex + 1;
    const totalDonors = donorStats.length;

    res.json({
      success: true,
      data: {
        currentRank: currentDonorRank,
        totalDonors,
        percentile: Math.round((1 - currentDonorIndex / totalDonors) * 100),
        topDonors: donorStats.slice(0, 10), // Top 10 for leaderboard
        currentDonorStats: donorStats[currentDonorIndex] || null
      }
    });

  } catch (error) {
    console.error('Error fetching donor ranking:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch ranking data',
      error: error.message
    });
  }
};

// Get donation timeline for charts
const getDonationTimeline = async (req, res) => {
  try {
    const userId = req.user.id;
    const { period = 'monthly', limit = 12 } = req.query;
    
    let groupBy, dateFormat;
    if (period === 'daily') {
      groupBy = { 
        year: { $year: '$dateCreated' },
        month: { $month: '$dateCreated' },
        day: { $dayOfMonth: '$dateCreated' }
      };
      dateFormat = '%Y-%m-%d';
    } else {
      groupBy = { 
        year: { $year: '$dateCreated' },
        month: { $month: '$dateCreated' }
      };
      dateFormat = '%Y-%m';
    }

    const timeline = await Donation.aggregate([
      { $match: { donorId: req.user._id } },
      {
        $group: {
          _id: groupBy,
          count: { $sum: 1 },
          totalWeight: { $sum: '$impact.estimatedKg' },
          totalMeals: { $sum: '$impact.estimatedMeals' },
          categories: { $push: '$foodType' }
        }
      },
      {
        $sort: { '_id.year': -1, '_id.month': -1, '_id.day': -1 }
      },
      {
        $limit: parseInt(limit)
      }
    ]);

    // Format the timeline data
    const formattedTimeline = timeline.map(item => {
      let dateStr;
      if (period === 'daily') {
        dateStr = `${item._id.year}-${String(item._id.month).padStart(2, '0')}-${String(item._id.day).padStart(2, '0')}`;
      } else {
        dateStr = `${item._id.year}-${String(item._id.month).padStart(2, '0')}`;
      }

      return {
        period: dateStr,
        donations: item.count,
        weight: item.totalWeight,
        meals: item.totalMeals,
        categoryBreakdown: getCategoryBreakdown(item.categories)
      };
    });

    res.json({
      success: true,
      data: {
        timeline: formattedTimeline.reverse(), // Show oldest to newest
        period,
        totalPeriods: formattedTimeline.length
      }
    });

  } catch (error) {
    console.error('Error fetching donation timeline:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch timeline data',
      error: error.message
    });
  }
};

// Helper functions
function calculatePercentageChange(current, previous) {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
}

function getCategoryBreakdown(categories) {
  const breakdown = {};
  categories.forEach(category => {
    breakdown[category] = (breakdown[category] || 0) + 1;
  });
  return breakdown;
}

export {
  getDonorAnalytics,
  getDonorRanking,
  getDonationTimeline
};