import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * DonationsList Component
 * 
 * Displays donor's donation history with:
 * - List of all donations with key details
 * - Status indicators and visual feedback
 * - Edit and cancel functionality for active donations
 * - Responsive card layout with animations
 */
const DonationsList = ({ donations, onEdit, onCancel }) => {
  
  // Add error handling and data validation
  try {
    console.log('DonationsList received donations:', donations);
    
    // Ensure donations is an array and provide fallback
    const safeDonations = Array.isArray(donations) ? donations : 
                         Array.isArray(donations?.donations) ? donations.donations :
                         Array.isArray(donations?.data) ? donations.data : [];
    
    console.log('SafeDonations processed:', safeDonations);

    // If no donations data, show empty state
    if (safeDonations.length === 0) {
      return (
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <div className="text-center py-8">
            <div className="text-4xl mb-3">📦</div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">No Donations Yet</h3>
            <p className="text-gray-600">Your donation history will appear here once you make your first donation.</p>
          </div>
        </div>
      );
    }
  
  // Get status color and icon
  const getStatusDetails = (status) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return {
          color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
          icon: '⏳',
          bgColor: 'from-yellow-50 to-orange-50',
          canEdit: true
        };
      case 'accepted':
        return {
          color: 'bg-blue-100 text-blue-800 border-blue-200',
          icon: '✅',
          bgColor: 'from-blue-50 to-indigo-50',
          canEdit: true
        };
      case 'completed':
        return {
          color: 'bg-green-100 text-green-800 border-green-200',
          icon: '🎉',
          bgColor: 'from-green-50 to-emerald-50',
          canEdit: false
        };
      case 'cancelled':
        return {
          color: 'bg-red-100 text-red-800 border-red-200',
          icon: '❌',
          bgColor: 'from-red-50 to-pink-50',
          canEdit: false
        };
      default:
        return {
          color: 'bg-gray-100 text-gray-800 border-gray-200',
          icon: '❓',
          bgColor: 'from-gray-50 to-slate-50',
          canEdit: false
        };
    }
  };

  // Get time since donation
  const getTimeSince = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;
    return date.toLocaleDateString();
  };

  // Get urgency level for expiry
  const getExpiryUrgency = (expiryDateTime) => {
    const expiry = new Date(expiryDateTime);
    const now = new Date();
    const hoursLeft = Math.floor((expiry - now) / (1000 * 60 * 60));
    
    if (hoursLeft < 0) return { level: 'expired', color: 'text-red-600', text: 'Expired' };
    if (hoursLeft <= 2) return { level: 'critical', color: 'text-red-600', text: `${hoursLeft}h left` };
    if (hoursLeft <= 6) return { level: 'urgent', color: 'text-orange-600', text: `${hoursLeft}h left` };
    if (hoursLeft <= 24) return { level: 'soon', color: 'text-yellow-600', text: `${hoursLeft}h left` };
    
    const daysLeft = Math.floor(hoursLeft / 24);
    return { level: 'safe', color: 'text-green-600', text: `${daysLeft}d left` };
  };

  // Container animations
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4 }
    },
    exit: {
      opacity: 0,
      x: -300,
      transition: { duration: 0.3 }
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center">
          <span className="text-3xl mr-2">📋</span>
          Your Donations
        </h2>
        <div className="text-sm text-gray-500">
          {safeDonations.length} total donations
        </div>
      </div>

      {/* Donations List */}
      <motion.div
        className="space-y-4"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <AnimatePresence>
          {safeDonations.map((donation, index) => {
            // Add safety checks for donation properties
            const safeId = donation._id || donation.id || `donation-${index}`;
            const safeStatus = donation.status || 'pending';
            const safeFoodType = donation.foodType || donation.food_type || 'Food Item';
            const safeCreatedAt = donation.createdAt || donation.created_at || donation.dateCreated || new Date().toISOString();
            const safeExpiryDateTime = donation.expiryDateTime || donation.expiry_date_time || donation.expiryDate || new Date().toISOString();
            const safeQuantity = donation.quantity || donation.amount || '1 unit';
            const safeLocation = donation.location?.address || donation.address || donation.location || 'Location not specified';
            const safeContact = donation.contactNumber || donation.phone || donation.contact || 'Not provided';
            const safeEstimatedValue = donation.estimatedValue || donation.estimated_value || donation.value || 'N/A';
            const safeNgoAssigned = donation.ngoAssigned || donation.ngo_assigned || donation.assignedNgo || null;
            const safeNotes = donation.notes || donation.description || null;
            
            const statusDetails = getStatusDetails(safeStatus);
            const timeSince = getTimeSince(safeCreatedAt);
            const expiryUrgency = getExpiryUrgency(safeExpiryDateTime);

            return (
              <motion.div
                key={safeId}
                className={`bg-gradient-to-r ${statusDetails.bgColor} rounded-xl shadow-md border border-gray-200 overflow-hidden`}
                variants={cardVariants}
                layout
                whileHover={{ y: -2, scale: 1.01 }}
                transition={{ duration: 0.2 }}
              >
                <div className="p-6">
                  
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center mb-2">
                        <h3 className="text-lg font-semibold text-gray-800 mr-3">
                          {safeFoodType}
                        </h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${statusDetails.color} flex items-center`}>
                          <span className="mr-1">{statusDetails.icon}</span>
                          {safeStatus}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">
                        Donation #{safeId} • Created {timeSince}
                      </p>
                    </div>
                    
                    {/* Action Buttons */}
                    {statusDetails.canEdit && onEdit && onCancel && (
                      <div className="flex space-x-2 ml-4">
                        <motion.button
                          onClick={() => onEdit(donation)}
                          className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium hover:bg-blue-200 transition-colors duration-200"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          ✏️ Edit
                        </motion.button>
                        <motion.button
                          onClick={() => onCancel(safeId)}
                          className="px-3 py-1 bg-red-100 text-red-700 rounded-lg text-sm font-medium hover:bg-red-200 transition-colors duration-200"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          ❌ Cancel
                        </motion.button>
                      </div>
                    )}
                  </div>

                  {/* Details Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                    
                    {/* Quantity */}
                    <div className="flex items-center">
                      <span className="text-2xl mr-2">📦</span>
                      <div>
                        <p className="text-sm text-gray-600">Quantity</p>
                        <p className="font-medium text-gray-800">{safeQuantity}</p>
                      </div>
                    </div>

                    {/* Expiry */}
                    <div className="flex items-center">
                      <span className="text-2xl mr-2">⏰</span>
                      <div>
                        <p className="text-sm text-gray-600">Expires</p>
                        <p className={`font-medium ${expiryUrgency.color}`}>
                          {expiryUrgency.text}
                        </p>
                      </div>
                    </div>

                    {/* Location */}
                    <div className="flex items-center">
                      <span className="text-2xl mr-2">📍</span>
                      <div>
                        <p className="text-sm text-gray-600">Location</p>
                        <p className="font-medium text-gray-800 truncate">
                          {typeof safeLocation === 'string' ? safeLocation.split(',')[0] : safeLocation}
                        </p>
                      </div>
                    </div>

                    {/* Value */}
                    <div className="flex items-center">
                      <span className="text-2xl mr-2">💰</span>
                      <div>
                        <p className="text-sm text-gray-600">Est. Value</p>
                        <p className="font-medium text-gray-800">{safeEstimatedValue}</p>
                      </div>
                    </div>
                  </div>

                  {/* NGO Assignment */}
                  {safeNgoAssigned && (
                    <div className="flex items-center mb-4 p-3 bg-white bg-opacity-50 rounded-lg">
                      <span className="text-2xl mr-2">🏢</span>
                      <div>
                        <p className="text-sm text-gray-600">Assigned to</p>
                        <p className="font-medium text-gray-800">{safeNgoAssigned}</p>
                      </div>
                    </div>
                  )}

                  {/* Notes */}
                  {safeNotes && (
                    <div className="mt-4 p-3 bg-white bg-opacity-50 rounded-lg">
                      <p className="text-sm text-gray-600 mb-1">Notes</p>
                      <p className="text-gray-800">{safeNotes}</p>
                    </div>
                  )}

                  {/* Progress Bar for Pending/Accepted */}
                  {(safeStatus.toLowerCase() === 'pending' || safeStatus.toLowerCase() === 'accepted') && (
                    <div className="mt-4">
                      <div className="flex justify-between text-sm text-gray-600 mb-2">
                        <span>Progress</span>
                        <span>{safeStatus.toLowerCase() === 'pending' ? '25%' : '75%'}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <motion.div
                          className={`h-2 rounded-full ${safeStatus.toLowerCase() === 'pending' ? 'bg-yellow-400' : 'bg-blue-400'}`}
                          initial={{ width: 0 }}
                          animate={{ width: safeStatus.toLowerCase() === 'pending' ? '25%' : '75%' }}
                          transition={{ duration: 1, delay: 0.5 }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </motion.div>

      {/* Empty State */}
      {donations.length === 0 && (
        <motion.div
          className="text-center py-12 bg-white rounded-xl shadow-md border border-gray-200"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <span className="text-6xl mb-4 block">📦</span>
          <h3 className="text-xl font-semibold text-gray-600 mb-2">
            No donations yet
          </h3>
          <p className="text-gray-500 mb-4">
            Start making a difference by creating your first donation
          </p>
          <motion.button
            className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:from-green-600 hover:to-emerald-600 transition-all duration-200"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => window.location.href = '/donor-form'}
          >
            Create Your First Donation
          </motion.button>
        </motion.div>
      )}
    </div>
  );
  
  } catch (error) {
    console.error('Error in DonationsList component:', error);
    return (
      <div className="bg-red-50 border border-red-200 rounded-2xl p-8">
        <div className="text-red-600 text-center">
          <div className="text-2xl mb-2">⚠️</div>
          <div className="font-semibold mb-2">Donations List Error</div>
          <div className="text-sm">Unable to load donations. Please refresh the page.</div>
        </div>
      </div>
    );
  }
};

export default DonationsList;