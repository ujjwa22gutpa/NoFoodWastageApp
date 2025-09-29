import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * BadgeDisplay Component
 * 
 * Shows donor's achievement badges with:
 * - Earned badges with unlock dates
 * - Progress towards unearned badges
 * - Badge categories and descriptions
 * - Interactive hover effects and animations
 */
const BadgeDisplay = ({ badges }) => {
  const [selectedBadge, setSelectedBadge] = useState(null);

  // Add error handling and data validation
  try {
    console.log('BadgeDisplay received badges:', badges);
    
    // Ensure badges is an array and provide fallback
    const safeBadges = Array.isArray(badges) ? badges : 
                      Array.isArray(badges?.badges) ? badges.badges :
                      Array.isArray(badges?.data) ? badges.data : [];
    
    console.log('SafeBadges processed:', safeBadges);

    // If no badges data, show empty state
    if (safeBadges.length === 0) {
      return (
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <div className="text-center py-8">
            <div className="text-4xl mb-3">🏅</div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">No Badges Yet</h3>
            <p className="text-gray-600">Start donating to earn your first achievement badge!</p>
          </div>
        </div>
      );
    }

  // Get badge visual details
  const getBadgeDetails = (badge) => {
    const badgeTypes = {
      'First Donation': { icon: '🌟', color: 'from-yellow-400 to-orange-400', tier: 'bronze' },
      'Generous Heart': { icon: '❤️', color: 'from-red-400 to-pink-400', tier: 'bronze' },
      'Community Hero': { icon: '🦸', color: 'from-blue-400 to-indigo-400', tier: 'silver' },
      'Sustainability Champion': { icon: '🌱', color: 'from-green-400 to-emerald-400', tier: 'silver' },
      'Golden Donor': { icon: '🏆', color: 'from-yellow-500 to-yellow-600', tier: 'gold' },
      'City Leader': { icon: '👑', color: 'from-purple-500 to-pink-500', tier: 'platinum' }
    };

    return badgeTypes[badge.name] || { icon: '🎖️', color: 'from-gray-400 to-gray-500', tier: 'bronze' };
  };

  // Get tier color
  const getTierColor = (tier) => {
    switch (tier) {
      case 'bronze': return 'text-orange-600';
      case 'silver': return 'text-gray-600';
      case 'gold': return 'text-yellow-600';
      case 'platinum': return 'text-purple-600';
      default: return 'text-gray-600';
    }
  };

  // Earned badges - add safety checks for badge properties
  const earnedBadges = safeBadges.filter(badge => badge && badge.earned);
  const unearnedBadges = safeBadges.filter(badge => badge && !badge.earned);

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

  const badgeVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: {
      opacity: 1,
      scale: 1,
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
          <span className="text-2xl mr-2">🏅</span>
          Achievements
        </h3>
        <div className="text-sm text-gray-500">
          {earnedBadges.length}/{safeBadges.length} earned
        </div>
      </div>

      {/* Progress Overview */}
      <div className="mb-6">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Progress</span>
          <span>{Math.round((earnedBadges.length / safeBadges.length) * 100)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <motion.div
            className="h-3 bg-gradient-to-r from-green-400 to-emerald-400 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${(earnedBadges.length / safeBadges.length) * 100}%` }}
            transition={{ duration: 1, delay: 0.5 }}
          />
        </div>
      </div>

      {/* Earned Badges */}
      {earnedBadges.length > 0 && (
        <div className="mb-6">
          <h4 className="text-lg font-medium text-gray-800 mb-3">Earned Badges</h4>
          <div className="grid grid-cols-2 gap-3">
            {earnedBadges.map((badge, index) => {
              const details = getBadgeDetails(badge);
              const safeId = badge.id || badge._id || `earned-${index}`;
              const safeName = badge.name || 'Unknown Badge';
              const safeEarnedDate = badge.earnedDate || badge.dateEarned || new Date().toISOString();
              
              return (
                <motion.div
                  key={safeId}
                  className="relative group cursor-pointer"
                  variants={badgeVariants}
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedBadge(badge)}
                >
                  <div className={`bg-gradient-to-br ${details.color} rounded-xl p-4 text-white shadow-lg`}>
                    <div className="text-center">
                      <div className="text-3xl mb-2">{details.icon}</div>
                      <h5 className="font-semibold text-sm mb-1">{safeName}</h5>
                      <p className="text-xs opacity-90">
                        {new Date(safeEarnedDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  
                  {/* Shine effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-0 group-hover:opacity-20 transform -skew-x-12 group-hover:translate-x-full transition-all duration-700 rounded-xl" />
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* Unearned Badges */}
      {unearnedBadges.length > 0 && (
        <div>
          <h4 className="text-lg font-medium text-gray-800 mb-3">In Progress</h4>
          <div className="space-y-3">
            {unearnedBadges.map((badge, index) => {
              const details = getBadgeDetails(badge);
              const safeId = badge.id || badge._id || `unearned-${index}`;
              const safeName = badge.name || 'Unknown Badge';
              const safeDescription = badge.description || 'Complete more donations to unlock this badge';
              
              return (
                <motion.div
                  key={safeId}
                  className="flex items-center p-3 bg-gray-50 rounded-xl border border-gray-200 cursor-pointer hover:bg-gray-100 transition-colors duration-200"
                  variants={badgeVariants}
                  whileHover={{ x: 4 }}
                  onClick={() => setSelectedBadge(badge)}
                >
                  <div className="text-3xl mr-3 filter grayscale opacity-50">
                    {details.icon}
                  </div>
                  <div className="flex-1">
                    <h5 className="font-medium text-gray-800 text-sm mb-1">{safeName}</h5>
                    <p className="text-xs text-gray-600 mb-2">{safeDescription}</p>
                    
                    {/* Progress bar */}
                    {badge.progress && (
                      <div>
                        <div className="flex justify-between text-xs text-gray-500 mb-1">
                          <span>Progress</span>
                          <span>{badge.progress}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <motion.div
                            className={`h-2 rounded-full bg-gradient-to-r ${details.color}`}
                            initial={{ width: 0 }}
                            animate={{ width: `${badge.progress}%` }}
                            transition={{ duration: 1, delay: 0.3 }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* Badge Detail Modal */}
      <AnimatePresence>
        {selectedBadge && (
          <motion.div
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedBadge(null)}
          >
            <motion.div
              className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6"
              initial={{ scale: 0.7, opacity: 0, y: 50 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.7, opacity: 0, y: 50 }}
              onClick={(e) => e.stopPropagation()}
            >
              {(() => {
                const details = getBadgeDetails(selectedBadge);
                return (
                  <div className="text-center">
                    <div className={`inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br ${details.color} rounded-full text-white text-4xl mb-4 shadow-lg`}>
                      {details.icon}
                    </div>
                    
                    <h3 className="text-2xl font-bold text-gray-800 mb-2">
                      {selectedBadge.name}
                    </h3>
                    
                    <p className="text-gray-600 mb-4">
                      {selectedBadge.description}
                    </p>
                    
                    <div className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getTierColor(details.tier)} bg-gray-100 mb-4`}>
                      {details.tier.toUpperCase()} TIER
                    </div>
                    
                    {selectedBadge.earned ? (
                      <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-4">
                        <p className="text-green-800 font-medium mb-1">🎉 Congratulations!</p>
                        <p className="text-green-600 text-sm">
                          Earned on {new Date(selectedBadge.earnedDate).toLocaleDateString()}
                        </p>
                      </div>
                    ) : (
                      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-4">
                        <p className="text-blue-800 font-medium mb-2">Keep going!</p>
                        {selectedBadge.progress && (
                          <div>
                            <div className="flex justify-between text-sm text-blue-600 mb-2">
                              <span>Progress</span>
                              <span>{selectedBadge.progress}%</span>
                            </div>
                            <div className="w-full bg-blue-200 rounded-full h-3">
                              <div
                                className={`h-3 rounded-full bg-gradient-to-r ${details.color}`}
                                style={{ width: `${selectedBadge.progress}%` }}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                    
                    <button
                      onClick={() => setSelectedBadge(null)}
                      className="bg-gray-100 text-gray-700 px-6 py-2 rounded-xl font-medium hover:bg-gray-200 transition-colors duration-200"
                    >
                      Close
                    </button>
                  </div>
                );
              })()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
  
  } catch (error) {
    console.error('Error in BadgeDisplay component:', error);
    return (
      <div className="bg-red-50 border border-red-200 rounded-2xl p-8">
        <div className="text-red-600 text-center">
          <div className="text-2xl mb-2">⚠️</div>
          <div className="font-semibold mb-2">Badge Display Error</div>
          <div className="text-sm">Unable to load badges. Please refresh the page.</div>
        </div>
      </div>
    );
  }
};

export default BadgeDisplay;