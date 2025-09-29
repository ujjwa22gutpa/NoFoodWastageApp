import React from 'react';
import { motion } from 'framer-motion';

/**
 * DonationDetailsModal Component
 * 
 * Modal displaying full donation details with:
 * - Complete donation information
 * - Donor contact details
 * - Action buttons (Accept/Reject/Complete)
 * - Animated modal with backdrop
 * 
 * @param {Object} donation - Complete donation data
 * @param {Function} onClose - Callback to close modal
 * @param {Function} onStatusUpdate - Callback to update donation status
 */
const DonationDetailsModal = ({ donation, onClose, onStatusUpdate }) => {
  if (!donation) return null;

  // Handle backdrop click
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  // Handle status update
  const handleStatusChange = (newStatus) => {
    onStatusUpdate(donation.id, newStatus);
  };

  // Get urgency level based on expiry time
  const getUrgencyLevel = (expiry) => {
    const hours = parseInt(expiry);
    if (hours <= 2) return { level: 'High', color: 'text-red-600 bg-red-50', icon: '🔥' };
    if (hours <= 6) return { level: 'Medium', color: 'text-orange-600 bg-orange-50', icon: '⚡' };
    return { level: 'Low', color: 'text-green-600 bg-green-50', icon: '✅' };
  };

  const urgency = getUrgencyLevel(donation.expiry);

  // Get status color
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

  return (
    <motion.div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={handleBackdropClick}
    >
      <motion.div
        className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        initial={{ scale: 0.7, opacity: 0, y: 50 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.7, opacity: 0, y: 50 }}
        transition={{ type: "spring", duration: 0.5 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">
                Donation Details
              </h2>
              <p className="text-gray-600">ID: #{donation.id}</p>
            </div>
            <div className="flex items-center space-x-3">
              <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(donation.status)}`}>
                {donation.status}
              </span>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 text-2xl font-bold transition-colors duration-200"
              >
                ×
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          
          {/* Food Information */}
          <div className="bg-gray-50 rounded-xl p-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
              <span className="text-2xl mr-2">🍽️</span>
              Food Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600 mb-1">Food Type</p>
                <p className="font-medium text-gray-800">{donation.foodType}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Quantity</p>
                <p className="font-medium text-gray-800">{donation.quantity}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Estimated Value</p>
                <p className="font-medium text-gray-800">{donation.estimatedValue}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Donation Time</p>
                <p className="font-medium text-gray-800">{donation.donationTime}</p>
              </div>
            </div>
          </div>

          {/* Urgency & Expiry */}
          <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-xl p-4 border border-orange-100">
            <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
              <span className="text-2xl mr-2">⏰</span>
              Urgency & Timing
            </h3>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Expires In</p>
                <p className="font-bold text-lg text-gray-800">{donation.expiry}</p>
              </div>
              <div className={`px-4 py-2 rounded-lg ${urgency.color} border flex items-center space-x-2`}>
                <span className="text-2xl">{urgency.icon}</span>
                <span className="font-medium">{urgency.level} Priority</span>
              </div>
            </div>
          </div>

          {/* Donor Information */}
          <div className="bg-blue-50 rounded-xl p-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
              <span className="text-2xl mr-2">👤</span>
              Donor Information
            </h3>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-600 mb-1">Contact</p>
                <p className="font-medium text-gray-800">{donation.donorContact}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Email</p>
                <p className="font-medium text-gray-800">{donation.donorEmail}</p>
              </div>
            </div>
          </div>

          {/* Location Information */}
          <div className="bg-green-50 rounded-xl p-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
              <span className="text-2xl mr-2">📍</span>
              Pickup Location
            </h3>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-600 mb-1">Area</p>
                <p className="font-medium text-gray-800">{donation.location}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Full Address</p>
                <p className="font-medium text-gray-800">{donation.pickupAddress}</p>
              </div>
            </div>
          </div>

          {/* Notes */}
          {donation.notes && (
            <div className="bg-purple-50 rounded-xl p-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
                <span className="text-2xl mr-2">📝</span>
                Additional Notes
              </h3>
              <p className="text-gray-700 leading-relaxed">{donation.notes}</p>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="p-6 border-t border-gray-200 bg-gray-50 rounded-b-2xl">
          <div className="flex flex-col sm:flex-row gap-3">
            
            {/* Conditional buttons based on current status */}
            {donation.status === 'Pending' && (
              <>
                <motion.button
                  onClick={() => handleStatusChange('Accepted')}
                  className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white py-3 px-6 rounded-xl font-semibold shadow-lg hover:from-green-600 hover:to-emerald-600 transition-all duration-200"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  ✅ Accept Donation
                </motion.button>
                <motion.button
                  onClick={() => handleStatusChange('Rejected')}
                  className="flex-1 bg-gradient-to-r from-red-500 to-pink-500 text-white py-3 px-6 rounded-xl font-semibold shadow-lg hover:from-red-600 hover:to-pink-600 transition-all duration-200"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  ❌ Reject Donation
                </motion.button>
              </>
            )}

            {donation.status === 'Accepted' && (
              <motion.button
                onClick={() => handleStatusChange('Completed')}
                className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-500 text-white py-3 px-6 rounded-xl font-semibold shadow-lg hover:from-blue-600 hover:to-indigo-600 transition-all duration-200"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                ✅ Mark as Completed
              </motion.button>
            )}

            {(donation.status === 'Completed' || donation.status === 'Rejected') && (
              <div className="flex-1 text-center py-3 text-gray-600">
                <span className="text-lg">
                  {donation.status === 'Completed' ? '✅ Donation Completed' : '❌ Donation Rejected'}
                </span>
              </div>
            )}

            {/* Close button */}
            <motion.button
              onClick={onClose}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-100 transition-all duration-200"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              Close
            </motion.button>
          </div>

          {/* Contact Actions */}
          <div className="mt-4 pt-4 border-t border-gray-200">
            <p className="text-sm text-gray-600 mb-3">Quick Actions:</p>
            <div className="flex flex-wrap gap-2">
              <a
                href={`tel:${donation.donorContact.split(' - ')[1]}`}
                className="inline-flex items-center px-3 py-1 bg-green-100 text-green-700 rounded-lg text-sm hover:bg-green-200 transition-colors duration-200"
              >
                📞 Call Donor
              </a>
              <a
                href={`mailto:${donation.donorEmail}`}
                className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-sm hover:bg-blue-200 transition-colors duration-200"
              >
                ✉️ Email Donor
              </a>
              <a
                href={`https://maps.google.com/?q=${encodeURIComponent(donation.pickupAddress)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center px-3 py-1 bg-purple-100 text-purple-700 rounded-lg text-sm hover:bg-purple-200 transition-colors duration-200"
              >
                🗺️ View on Map
              </a>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default DonationDetailsModal;