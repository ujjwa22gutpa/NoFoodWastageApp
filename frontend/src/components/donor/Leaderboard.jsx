import React, { useState } from 'react';
import { motion } from 'framer-motion';

/**
 * Leaderboard Component
 * 
 * Shows community rankings and impact with:
 * - Top donors in the city/community
 * - Current user's position highlighted
 * - Monthly and all-time leaderboards
 * - Motivational elements and achievements
 */
const Leaderboard = ({ cityLeaderboard, globalLeaderboard }) => {
  const [viewMode, setViewMode] = useState('city'); // 'city' or 'global'
  
  // Get current leaderboard based on view mode
  const currentLeaderboard = viewMode === 'city' ? cityLeaderboard : globalLeaderboard;

  // Get rank colors and icons
  const getRankDetails = (rank) => {
    switch (rank) {
      case 1:
        return { color: 'text-yellow-600', bg: 'bg-yellow-50 border-yellow-200', icon: '🥇' };
      case 2:
        return { color: 'text-gray-600', bg: 'bg-gray-50 border-gray-200', icon: '🥈' };
      case 3:
        return { color: 'text-orange-600', bg: 'bg-orange-50 border-orange-200', icon: '🥉' };
      default:
        return { color: 'text-blue-600', bg: 'bg-blue-50 border-blue-200', icon: '🏅' };
    }
  };

  // Container animations
  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        staggerChildren: 0.05
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.3 }
    }
  };

  return (
    <motion.div
      className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-gray-800 flex items-center">
          <span className="text-2xl mr-2">🏆</span>
          Leaderboard
        </h3>
        <div className="flex bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setViewMode('city')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors duration-200 ${
              viewMode === 'city'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            City
          </button>
          <button
            onClick={() => setViewMode('global')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors duration-200 ${
              viewMode === 'global'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            Global
          </button>
        </div>
      </div>

      {/* Top 3 Podium */}
      <div className="mb-6">
        <div className="flex justify-center items-end space-x-4 mb-4">
          {currentLeaderboard.slice(0, 3).map((user, index) => {
            const rankDetails = getRankDetails(user.rank);
            const heights = ['h-16', 'h-20', 'h-14']; // 2nd, 1st, 3rd
            const order = [1, 0, 2]; // Display order: 2nd, 1st, 3rd
            const actualIndex = order.indexOf(index);
            
            return (
              <motion.div
                key={user.rank}
                className="text-center"
                variants={itemVariants}
                style={{ order: actualIndex }}
              >
                <div className={`${heights[index]} w-16 ${rankDetails.bg} border-2 rounded-t-lg flex items-end justify-center pb-2 relative`}>
                  <span className="text-2xl">{rankDetails.icon}</span>
                  <div className="absolute -top-10 w-full">
                    <div className="w-10 h-10 bg-white rounded-full border-2 border-gray-200 mx-auto mb-1 flex items-center justify-center">
                      <span className="text-lg">👤</span>
                    </div>
                    <p className="text-xs font-medium text-gray-800 truncate px-1">
                      {user.isCurrentUser ? 'You' : user.name.split(' ')[0]}
                    </p>
                  </div>
                </div>
                <div className="mt-2">
                  <p className="text-sm font-bold text-gray-800">{user.meals}</p>
                  <p className="text-xs text-gray-500">meals</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Detailed Rankings */}
      <div className="space-y-2">
        <h4 className="text-sm font-medium text-gray-700 mb-3">
          {viewMode === 'city' ? 'City Rankings' : 'Global Rankings'} - This Month
        </h4>
        
        {currentLeaderboard.map((user, index) => {
          const rankDetails = getRankDetails(user.rank);
          
          return (
            <motion.div
              key={user.rank}
              className={`flex items-center p-3 rounded-xl border transition-all duration-200 ${
                user.isCurrentUser
                  ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-200 ring-2 ring-green-200'
                  : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
              }`}
              variants={itemVariants}
              whileHover={{ x: 2 }}
            >
              
              {/* Rank */}
              <div className="flex items-center justify-center w-8 h-8 mr-3">
                {user.rank <= 3 ? (
                  <span className="text-xl">{rankDetails.icon}</span>
                ) : (
                  <span className={`text-sm font-bold ${rankDetails.color}`}>
                    #{user.rank}
                  </span>
                )}
              </div>

              {/* User Info */}
              <div className="flex-1">
                <div className="flex items-center">
                  <p className={`font-medium text-sm ${
                    user.isCurrentUser ? 'text-green-800' : 'text-gray-800'
                  }`}>
                    {user.isCurrentUser ? `${user.name} (You)` : user.name}
                  </p>
                  {user.isCurrentUser && (
                    <span className="ml-2 px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full font-medium">
                      You
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-500">{user.city}</p>
              </div>

              {/* Meals Count */}
              <div className="text-right">
                <p className={`font-bold text-sm ${
                  user.isCurrentUser ? 'text-green-800' : 'text-gray-800'
                }`}>
                  {user.meals}
                </p>
                <p className="text-xs text-gray-500">meals</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Motivational Section */}
      <motion.div
        className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200"
        variants={itemVariants}
      >
        <div className="text-center">
          <h4 className="font-semibold text-blue-800 mb-1">Keep Going! 🚀</h4>
          <p className="text-sm text-blue-600">
            {(() => {
              const currentUser = currentLeaderboard.find(user => user.isCurrentUser);
              if (!currentUser) return "Join the leaderboard by making donations!";
              
              if (currentUser.rank === 1) {
                return "Amazing! You're the top donor this month! 👑";
              } else if (currentUser.rank <= 3) {
                return "You're in the top 3! Keep up the amazing work! 🏆";
              } else if (currentUser.rank <= 5) {
                return "So close to the top 3! A few more donations can get you there! 💪";
              } else {
                const nextRank = currentLeaderboard.find(user => user.rank === currentUser.rank - 1);
                const mealsNeeded = nextRank ? nextRank.meals - currentUser.meals + 1 : 0;
                return `${mealsNeeded} more meals to reach rank #${currentUser.rank - 1}! 🎯`;
              }
            })()}
          </p>
        </div>
      </motion.div>

      {/* Quick Stats */}
      <div className="mt-4 grid grid-cols-2 gap-4">
        <div className="text-center p-3 bg-green-50 rounded-xl">
          <p className="text-lg font-bold text-green-600">
            {currentLeaderboard.reduce((sum, user) => sum + user.meals, 0)}
          </p>
          <p className="text-xs text-green-700">Total community meals</p>
        </div>
        <div className="text-center p-3 bg-purple-50 rounded-xl">
          <p className="text-lg font-bold text-purple-600">
            {currentLeaderboard.length}
          </p>
          <p className="text-xs text-purple-700">Active donors</p>
        </div>
      </div>
    </motion.div>
  );
};

export default Leaderboard;