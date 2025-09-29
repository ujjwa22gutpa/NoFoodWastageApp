import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';

/**
 * StatsSection C    return (
      <span className="text-2xl font-bold text-gray-800">
        {prefix}{displayValue.toLocaleString()}{suffix}
      </span>
    );
  };

  // Add a debug component to show raw values
  const DebugInfo = ({ title, value }) => (
    <div className="text-xs text-gray-400 mt-1">
      {title}: {JSON.stringify(value)}
    </div>
  );nt
 * 
 * Displays donor's impact statistics with:
 * - Monthly and all-time donation metrics
 * - Animated counters for visual appeal
 * - Impact visualization with icons and colors
 * - Progress indicators and achievements
 */
const StatsSection = ({ stats }) => {
  console.log('🔥 StatsSection component rendered with stats:', stats);
  
  try {
    const [animatedStats, setAnimatedStats] = useState({
      thisMonth: { donations: 0, meals: 0, kgDonated: 0, estimatedValue: 0 },
      allTime: { donations: 0, meals: 0, kgDonated: 0, estimatedValue: 0 }
    });

    // Early return if stats are not loaded
    if (!stats) {
      console.log('⚠️ No stats provided, showing loading state');
      return (
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <div className="text-gray-400 text-center">Loading statistics...</div>
        </div>
      );
    }

    // Debug logging
    // Memoize the stats processing to prevent infinite re-renders
    const safeStats = useMemo(() => {
      if (!stats) return null;
      
      console.log('🔍 Raw stats received:', JSON.stringify(stats, null, 2));
      
      // Extract the actual statistics object from the response
      // Backend structure: { data: { statistics: { monthly: {...}, allTime: {...} }, ranking: {...} } }
      const actualStats = stats.data?.statistics || stats.statistics || stats;
      const rankingData = stats.data?.ranking || stats.ranking || {};
      console.log('📊 Extracted actualStats:', JSON.stringify(actualStats, null, 2));
      console.log('🏆 Extracted ranking data:', JSON.stringify(rankingData, null, 2));
      console.log('🔍 Checking allTime vs lifetime:', {
        hasAllTime: !!actualStats.allTime,
        hasLifetime: !!actualStats.lifetime,
        allTimeData: actualStats.allTime,
        lifetimeData: actualStats.lifetime
      });

      // Ensure we have valid numbers for all fields
      const processedStats = {
        thisMonth: {
          donations: Number(actualStats.monthly?.totalDonations) || 0,
          meals: Number(actualStats.monthly?.totalMeals) || 0,
          kgDonated: Number(actualStats.monthly?.totalKg || actualStats.monthly?.totalWeight) || 0,
          estimatedValue: Number(actualStats.monthly?.totalValue) || 0
        },
        allTime: {
          donations: Number((actualStats.allTime || actualStats.lifetime)?.totalDonations) || 0,
          meals: Number((actualStats.allTime || actualStats.lifetime)?.totalMeals) || 0,
          kgDonated: Number((actualStats.allTime || actualStats.lifetime)?.totalKg || (actualStats.allTime || actualStats.lifetime)?.totalWeight) || 0,
          estimatedValue: Number((actualStats.allTime || actualStats.lifetime)?.totalValue) || 0,
          ngoPartners: Number((actualStats.allTime || actualStats.lifetime)?.ngoPartners) || 0,
          citiesHelped: Number((actualStats.allTime || actualStats.lifetime)?.citiesHelped || (actualStats.allTime || actualStats.lifetime)?.cities) || 1
        },
        cityRank: rankingData.cityRank || 'N/A',
        currentRank: rankingData.currentRank || 'N/A',
        totalDonors: rankingData.totalDonors || 0,
        percentile: rankingData.percentile || 0
      };

      console.log('✅ Final processed stats with numbers:', processedStats);
      console.log('📊 This month donations:', processedStats.thisMonth.donations);
      console.log('🍽️ This month meals:', processedStats.thisMonth.meals);
      return processedStats;
    }, [stats]);

    // Early return if safeStats is null
    if (!safeStats) {
      console.log('⚠️ No safeStats, showing loading with fallback data');
      // Show some mock data for testing
      const fallbackStats = {
        thisMonth: { donations: 5, meals: 25, kgDonated: 12.5, estimatedValue: 75 },
        allTime: { donations: 15, meals: 125, kgDonated: 62.5, estimatedValue: 375 }
      };
      
      return (
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <div className="text-gray-400 text-center mb-4">Loading statistics... (Using test data)</div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold">{fallbackStats.thisMonth.donations}</div>
              <div className="text-sm text-gray-600">Test Donations</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{fallbackStats.thisMonth.meals}</div>
              <div className="text-sm text-gray-600">Test Meals</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{fallbackStats.thisMonth.kgDonated} kg</div>
              <div className="text-sm text-gray-600">Test Weight</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">${fallbackStats.thisMonth.estimatedValue}</div>
              <div className="text-sm text-gray-600">Test Value</div>
            </div>
          </div>
        </div>
      );
    }

  // Animate counters on component mount
  useEffect(() => {
    // Direct update without complex animation to ensure data shows
    if (safeStats) {
      setAnimatedStats({
        thisMonth: {
          donations: safeStats.thisMonth.donations,
          meals: safeStats.thisMonth.meals,
          kgDonated: safeStats.thisMonth.kgDonated,
          estimatedValue: safeStats.thisMonth.estimatedValue
        },
        allTime: {
          donations: safeStats.allTime.donations,
          meals: safeStats.allTime.meals,
          kgDonated: safeStats.allTime.kgDonated,
          estimatedValue: safeStats.allTime.estimatedValue
        }
      });
    }
  }, [safeStats]); // Update dependency

  // Simplified animated number component that actually works
  const AnimatedNumber = ({ value, prefix = "", suffix = "" }) => {
    const [displayValue, setDisplayValue] = useState(0);

    useEffect(() => {
      // Ensure we have a valid number
      const numValue = Number(value) || 0;
      
      if (numValue === 0) {
        setDisplayValue(0);
        return;
      }

      const duration = 1000; // Shorter duration
      const steps = 30; // Fewer steps for smoother animation
      const increment = numValue / steps;
      let current = 0;
      
      const timer = setInterval(() => {
        current += increment;
        if (current >= numValue) {
          setDisplayValue(numValue);
          clearInterval(timer);
        } else {
          setDisplayValue(Math.floor(current));
        }
      }, duration / steps);

      return () => clearInterval(timer);
    }, [value]);

    return (
      <span className="font-bold text-2xl">
        {prefix}{displayValue.toLocaleString()}{suffix}
      </span>
    );
  };

  // Container animations
  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        staggerChildren: 0.1
      }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.4 }
    }
  };

  return (
    <motion.div
      className="space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      
      {/* Section Header */}
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Your Impact Dashboard</h2>
        <p className="text-gray-600">See the difference you're making in your community</p>
      </div>

      {/* This Month Stats */}
      <motion.div
        className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100"
        variants={cardVariants}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-gray-800 flex items-center">
            <span className="text-2xl mr-2">📅</span>
            This Month
          </h3>
          <div className="text-sm text-gray-500">
            September 2025
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          
          {/* Donations */}
          <div className="text-center">
            <div className="bg-gradient-to-br from-blue-100 to-blue-200 rounded-xl p-4 mb-3">
              <span className="text-3xl">📦</span>
            </div>
            <div className="text-2xl font-bold text-gray-800">
              <AnimatedNumber value={safeStats.thisMonth.donations} />
            </div>
            <p className="text-sm text-gray-600 mt-1">Donations</p>
            {/* Debug info */}
            <p className="text-xs text-gray-400">(Value: {safeStats.thisMonth.donations})</p>
          </div>

          {/* Meals */}
          <div className="text-center">
            <div className="bg-gradient-to-br from-green-100 to-green-200 rounded-xl p-4 mb-3">
              <span className="text-3xl">🍽️</span>
            </div>
            <div className="text-2xl font-bold text-gray-800">
              <AnimatedNumber value={safeStats.thisMonth.meals} />
            </div>
            <p className="text-sm text-gray-600 mt-1">Meals Provided</p>
            <p className="text-xs text-gray-400">(Value: {safeStats.thisMonth.meals})</p>
          </div>

          {/* Weight */}
          <div className="text-center">
            <div className="bg-gradient-to-br from-purple-100 to-purple-200 rounded-xl p-4 mb-3">
              <span className="text-3xl">⚖️</span>
            </div>
            <div className="text-2xl font-bold text-gray-800">
              <AnimatedNumber value={safeStats.thisMonth.kgDonated} suffix=" kg" />
            </div>
            <p className="text-sm text-gray-600 mt-1">Food Donated</p>
            <p className="text-xs text-gray-400">(Value: {safeStats.thisMonth.kgDonated})</p>
          </div>

          {/* Value */}
          <div className="text-center">
            <div className="bg-gradient-to-br from-yellow-100 to-yellow-200 rounded-xl p-4 mb-3">
              <span className="text-3xl">💰</span>
            </div>
            <div className="text-2xl font-bold text-gray-800">
              <AnimatedNumber value={safeStats.thisMonth.estimatedValue} prefix="$" />
            </div>
            <p className="text-sm text-gray-600 mt-1">Estimated Value</p>
            <p className="text-xs text-gray-400">(Value: {safeStats.thisMonth.estimatedValue})</p>
          </div>
        </div>
      </motion.div>

      {/* All Time Stats */}
      <motion.div
        className="bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl shadow-lg p-6 text-white"
        variants={cardVariants}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold flex items-center">
            <span className="text-2xl mr-2">🏆</span>
            Lifetime Impact
          </h3>
          <div className="text-sm text-green-100">
            Since {new Date('2025-01-15').toLocaleDateString()}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
          
          {/* Total Donations */}
          <div className="text-center">
            <div className="bg-white bg-opacity-20 rounded-xl p-4 mb-3">
              <span className="text-3xl">📈</span>
            </div>
            <AnimatedNumber value={safeStats.allTime.donations} />
            <p className="text-sm text-green-100 mt-1">Total Donations</p>
          </div>

          {/* Total Meals */}
          <div className="text-center">
            <div className="bg-white bg-opacity-20 rounded-xl p-4 mb-3">
              <span className="text-3xl">🍽️</span>
            </div>
            <AnimatedNumber value={safeStats.allTime.meals} />
            <p className="text-sm text-green-100 mt-1">Meals Provided</p>
          </div>

          {/* NGO Partners */}
          <div className="text-center">
            <div className="bg-white bg-opacity-20 rounded-xl p-4 mb-3">
              <span className="text-3xl">🤝</span>
            </div>
            <AnimatedNumber value={safeStats.allTime.ngoPartners} />
            <p className="text-sm text-green-100 mt-1">NGO Partners</p>
          </div>
        </div>
      </motion.div>

      {/* Achievement Highlights */}
      <motion.div
        className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100"
        variants={cardVariants}
      >
        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
          <span className="text-2xl mr-2">🎯</span>
          Community Standing
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* City Rank */}
          <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl">
            <div>
              <p className="text-sm text-gray-600">City Ranking</p>
              <p className="text-2xl font-bold text-blue-600">#{safeStats.cityRank}</p>
              {safeStats.cityRank !== 'N/A' && (
                <p className="text-xs text-blue-500">In your city</p>
              )}
            </div>
            <div className="text-4xl">🏙️</div>
          </div>

          {/* Overall Rank */}
          <div className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl">
            <div>
              <p className="text-sm text-gray-600">Overall Ranking</p>
              <p className="text-2xl font-bold text-purple-600">#{safeStats.currentRank}</p>
              {safeStats.totalDonors > 0 && (
                <p className="text-xs text-purple-500">
                  Out of {safeStats.totalDonors} donors
                  {safeStats.percentile > 0 && ` (Top ${safeStats.percentile}%)`}
                </p>
              )}
            </div>
            <div className="text-4xl">🌟</div>
          </div>
        </div>

        {/* Motivational Message */}
        <motion.div
          className="mt-6 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.5 }}
        >
          <p className="text-center text-green-800 font-medium">
            🌟 Amazing work! You've helped feed {safeStats.allTime.meals} people and prevented {safeStats.allTime.kgDonated}kg of food waste!
          </p>
        </motion.div>
      </motion.div>
    </motion.div>
  );
  
  } catch (error) {
    console.error('Error in StatsSection component:', error);
    return (
      <div className="bg-red-50 border border-red-200 rounded-2xl p-8">
        <div className="text-red-600 text-center">
          <div className="text-2xl mb-2">⚠️</div>
          <div className="font-semibold mb-2">Stats Component Error</div>
          <div className="text-sm">Unable to load statistics. Please refresh the page.</div>
        </div>
      </div>
    );
  }
};

export default StatsSection;