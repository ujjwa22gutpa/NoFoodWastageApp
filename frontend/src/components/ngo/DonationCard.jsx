import React from 'react';
import { motion } from 'framer-motion';

/**
 * DonationCard Component
 * 
 * Displays a single donation summary card with:
 * - Food type, quantity, expiry time, location
 * - Status badge with color coding
 * - "View Details" button to open modal
 * 
 * @param {Object} donation - Donation data object
 * @param {Function} onViewDetails - Callback to open details modal
 */
const DonationCard = ({ donation, onViewDetails }) => {
  // Status color mapping
  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'accepted':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  // Get urgency level based on expiry time
  const getUrgencyLevel = (expiry) => {
    const hours = parseInt(expiry);
    if (hours <= 2) return { level: 'high', color: 'text-red-600', icon: '🔥' };
    if (hours <= 6) return { level: 'medium', color: 'text-orange-600', icon: '⚡' };
    return { level: 'low', color: 'text-green-600', icon: '✅' };
  };

  const urgency = getUrgencyLevel(donation.expiry);

  return (
    <motion.div
      className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 overflow-hidden"
      whileHover={{ y: -4, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Header with Status Badge */}
      <div className="p-4 pb-2">
        <div className="flex justify-between items-start mb-3">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-800 mb-1">
              {donation.foodType}
            </h3>
            <p className="text-sm text-gray-600">
              Donor ID: #{donation.id}
            </p>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(donation.status)}`}>
            {donation.status}
          </span>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-4 pb-4">
        {/* Quantity and Food Type */}
        <div className="mb-3">
          <div className="flex items-center mb-2">
            <span className="text-2xl mr-2">🍽️</span>
            <span className="text-lg font-medium text-gray-700">
              {donation.quantity}
            </span>
          </div>
        </div>

        {/* Location */}
        <div className="flex items-center mb-3">
          <span className="text-lg mr-2">📍</span>
          <span className="text-sm text-gray-600">
            {donation.location}
          </span>
        </div>

        {/* Expiry with Urgency Indicator */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <span className="text-lg mr-2">⏰</span>
            <span className="text-sm text-gray-600">
              Expires in: <span className={`font-medium ${urgency.color}`}>
                {donation.expiry}
              </span>
            </span>
          </div>
          <span className="text-lg" title={`${urgency.level} urgency`}>
            {urgency.icon}
          </span>
        </div>

        {/* Action Button */}
        <motion.button
          onClick={() => onViewDetails(donation)}
          className="w-full bg-gradient-to-r from-blue-500 to-indigo-500 text-white py-2 px-4 rounded-lg font-medium text-sm hover:from-blue-600 hover:to-indigo-600 transition-all duration-200 shadow-md hover:shadow-lg"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          View Details
        </motion.button>
      </div>

      {/* Bottom Accent Border */}
      <div className={`h-1 ${
        donation.status.toLowerCase() === 'pending' 
          ? 'bg-gradient-to-r from-yellow-400 to-orange-400' 
          : donation.status.toLowerCase() === 'accepted'
          ? 'bg-gradient-to-r from-blue-400 to-indigo-400'
          : 'bg-gradient-to-r from-green-400 to-emerald-400'
      }`} />
    </motion.div>
  );
};

export default DonationCard;