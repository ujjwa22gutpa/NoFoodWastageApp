import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { donorAPI } from '../../services/api';

/**
 * EditDonationModal Component
 * 
 * Modal for editing active donations with:
 * - Form validation for all fields
 * - Real-time field updates
 * - Save and cancel functionality
 * - Only allows editing for Pending/Accepted donations
 */
const EditDonationModal = ({ donation, onUpdate, onClose }) => {
  console.log('🔧 EditDonationModal rendered with donation:', donation);
  
  const [formData, setFormData] = useState({
    foodType: '',
    quantity: '',
    expiryDateTime: '',
    location: '',
    city: '',
    notes: ''
  });
  
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Initialize form data when donation changes
  useEffect(() => {
    if (donation) {
      setFormData({
        foodType: donation.foodType || '',
        quantity: donation.quantity || '',
        expiryDateTime: donation.expiryDateTime || '',
        location: donation.location?.address || '',
        city: donation.location?.city || '',
        notes: donation.notes || ''
      });
    }
  }, [donation]);

  // Food type options
  const foodTypes = [
    'Cooked Meals',
    'Fresh Produce',
    'Packaged Food',
    'Dairy Products',
    'Baked Goods',
    'Beverages',
    'Canned Goods',
    'Frozen Items'
  ];

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};

    if (!formData.foodType.trim()) {
      newErrors.foodType = 'Food type is required';
    }

    if (!formData.quantity.trim()) {
      newErrors.quantity = 'Quantity is required';
    }

    if (!formData.expiryDateTime) {
      newErrors.expiryDateTime = 'Expiry date and time is required';
    } else {
      const expiryDate = new Date(formData.expiryDateTime);
      const now = new Date();
      if (expiryDate <= now) {
        newErrors.expiryDateTime = 'Expiry date must be in the future';
      }
    }

    if (!formData.location.trim()) {
      newErrors.location = 'Pickup location is required';
    }

    if (!formData.city.trim()) {
      newErrors.city = 'City is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle button click (for debugging)
  const handleButtonClick = (e) => {
    console.log('🖱️ Save button clicked - INITIAL LOG');
    console.log('🖱️ Event:', e);
    console.log('🖱️ Button click handler started');
    e.preventDefault();
    handleSubmit(e);
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    console.log('🔄 Form submission started');
    console.log('Form data:', formData);
    console.log('Donation:', donation);
    console.log('isSubmitting:', isSubmitting);
    
    if (isSubmitting) {
      console.log('⚠️ Already submitting, ignoring duplicate submission');
      return;
    }
    
    if (!validateForm()) {
      console.log('❌ Form validation failed');
      console.log('Validation errors:', errors);
      return;
    }

    console.log('✅ Form validation passed');
    setIsSubmitting(true);
    
    try {
      // Prepare the update data with proper location structure
      const updateData = {
        foodType: formData.foodType,
        quantity: formData.quantity,
        expiryDateTime: formData.expiryDateTime,
        notes: formData.notes,
        location: {
          address: formData.location,
          city: formData.city,
          // Preserve existing coordinates if they exist
          ...(donation.location?.coordinates && { coordinates: donation.location.coordinates }),
          ...(donation.location?.region && { region: donation.location.region })
        }
      };

      console.log('🚀 Making API call with data:', updateData);
      console.log('Donation ID:', donation._id);
      
      // Validate donation ID
      if (!donation._id) {
        throw new Error('No donation ID found. Cannot update donation.');
      }

      // Make actual API call to update the donation
      const response = await donorAPI.updateDonation(donation._id, updateData);
      
      console.log('📡 API response received:', response);
      console.log('📡 Response status:', response.status);
      console.log('📡 Response data:', JSON.stringify(response.data, null, 2));
      
      // Check if response has the donation data (different response format)
      if (response.data && (response.data.success || response.data.donation)) {
        console.log('✅ Update successful, calling onUpdate');
        
        // Extract the donation data - handle different response formats
        const updatedDonationData = response.data.data?.donation || response.data.donation || response.data;
        console.log('Updated donation data:', updatedDonationData);
        console.log('onUpdate function:', onUpdate);
        console.log('Is onUpdate a function?', typeof onUpdate === 'function');
        
        // Call onUpdate with the updated donation from backend - this will handle closing
        if (typeof onUpdate === 'function') {
          console.log('🔄 Calling onUpdate callback...');
          onUpdate(updatedDonationData);
          console.log('✅ onUpdate callback completed');
        } else {
          console.error('❌ onUpdate is not a function!');
        }
        
        // TEMPORARY: Also close modal directly for immediate feedback
        console.log('🔒 Attempting to close modal directly...');
        if (typeof onClose === 'function') {
          console.log('🔒 Calling onClose directly...');
          onClose();
          console.log('✅ onClose called');
        } else {
          console.error('❌ onClose is not a function!');
        }
        
        // Show success message
        alert('Donation updated successfully!');
      } else {
        console.log('❌ Update failed - response indicates failure');
        throw new Error(response.data?.message || 'Failed to update donation');
      }
    } catch (error) {
      console.error('❌ Error updating donation:', error);
      console.error('❌ Update data that was sent:', JSON.stringify(updateData, null, 2));
      console.error('❌ Full error object:', JSON.stringify(error, null, 2));
      console.error('❌ Error response:', error.response);
      console.error('❌ Error response data:', error.response?.data);
      
      let errorMessage = 'Failed to update donation. Please try again.';
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.data?.errors) {
        errorMessage = error.response.data.errors.join(', ');
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      console.error('❌ Final error message:', errorMessage);
      alert('ERROR: ' + errorMessage);
    } finally {
      console.log('🏁 Finally block - setting isSubmitting to false');
      setIsSubmitting(false);
    }
  };

  // Handle backdrop click
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  // Check if donation can be edited
  const canEdit = donation && ['Pending', 'Accepted'].includes(donation.status);

  if (!donation) return null;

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
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Edit Donation</h2>
              <p className="text-gray-600">Update your donation details (ID: #{donation.id})</p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl font-bold transition-colors duration-200"
            >
              ×
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          
          {/* Food Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Food Type *
            </label>
            <select
              name="foodType"
              value={formData.foodType}
              onChange={handleInputChange}
              disabled={!canEdit}
              className={`w-full px-4 py-3 border-2 rounded-xl bg-white focus:outline-none transition-all duration-200 ${
                errors.foodType 
                  ? 'border-red-300 focus:border-red-400' 
                  : 'border-gray-200 focus:border-green-400'
              } ${!canEdit ? 'bg-gray-100 cursor-not-allowed' : ''}`}
            >
              <option value="">Select food type</option>
              {foodTypes.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
            {errors.foodType && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-red-500 text-sm mt-1"
              >
                {errors.foodType}
              </motion.p>
            )}
          </div>

          {/* Quantity */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Quantity *
            </label>
            <input
              type="text"
              name="quantity"
              value={formData.quantity}
              onChange={handleInputChange}
              disabled={!canEdit}
              placeholder="e.g., 50 servings, 25 kg, 100 items"
              className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none transition-all duration-200 ${
                errors.quantity 
                  ? 'border-red-300 focus:border-red-400' 
                  : 'border-gray-200 focus:border-green-400'
              } ${!canEdit ? 'bg-gray-100 cursor-not-allowed' : ''}`}
            />
            {errors.quantity && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-red-500 text-sm mt-1"
              >
                {errors.quantity}
              </motion.p>
            )}
          </div>

          {/* Expiry Date & Time */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Expiry Date & Time *
            </label>
            <input
              type="datetime-local"
              name="expiryDateTime"
              value={formData.expiryDateTime}
              onChange={handleInputChange}
              disabled={!canEdit}
              min={new Date().toISOString().slice(0, 16)}
              className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none transition-all duration-200 ${
                errors.expiryDateTime 
                  ? 'border-red-300 focus:border-red-400' 
                  : 'border-gray-200 focus:border-green-400'
              } ${!canEdit ? 'bg-gray-100 cursor-not-allowed' : ''}`}
            />
            {errors.expiryDateTime && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-red-500 text-sm mt-1"
              >
                {errors.expiryDateTime}
              </motion.p>
            )}
          </div>

          {/* Pickup Location */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Pickup Location *
            </label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleInputChange}
              disabled={!canEdit}
              placeholder="Enter pickup address"
              className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none transition-all duration-200 ${
                errors.location 
                  ? 'border-red-300 focus:border-red-400' 
                  : 'border-gray-200 focus:border-green-400'
              } ${!canEdit ? 'bg-gray-100 cursor-not-allowed' : ''}`}
            />
            {errors.location && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-red-500 text-sm mt-1"
              >
                {errors.location}
              </motion.p>
            )}
          </div>

          {/* City */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              City *
            </label>
            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleInputChange}
              disabled={!canEdit}
              placeholder="Enter city"
              className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none transition-all duration-200 ${
                errors.city 
                  ? 'border-red-300 focus:border-red-400' 
                  : 'border-gray-200 focus:border-green-400'
              } ${!canEdit ? 'bg-gray-100 cursor-not-allowed' : ''}`}
            />
            {errors.city && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-red-500 text-sm mt-1"
              >
                {errors.city}
              </motion.p>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Additional Notes
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              disabled={!canEdit}
              rows={3}
              placeholder="Any special instructions or details..."
              className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none transition-all duration-200 resize-none ${
                errors.notes 
                  ? 'border-red-300 focus:border-red-400' 
                  : 'border-gray-200 focus:border-green-400'
              } ${!canEdit ? 'bg-gray-100 cursor-not-allowed' : ''}`}
            />
          </div>

          {/* Status Warning */}
          {!canEdit && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
              <p className="text-yellow-800 font-medium mb-1">⚠️ Cannot Edit</p>
              <p className="text-yellow-700 text-sm">
                This donation cannot be edited because its status is "{donation.status}". 
                Only Pending and Accepted donations can be modified.
              </p>
            </div>
          )}
        </form>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 bg-gray-50 rounded-b-2xl">
          <div className="flex flex-col sm:flex-row gap-3">
            
            {canEdit ? (
              <>
                <motion.button
                  type="button"
                  onClick={handleButtonClick}
                  disabled={isSubmitting}
                  className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white py-3 px-6 rounded-xl font-semibold shadow-lg hover:from-green-600 hover:to-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                  whileHover={!isSubmitting ? { scale: 1.02 } : {}}
                  whileTap={!isSubmitting ? { scale: 0.98 } : {}}
                >
                  {isSubmitting ? (
                    <div className="flex items-center justify-center">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                      Saving...
                    </div>
                  ) : (
                    '💾 Save Changes'
                  )}
                </motion.button>
                
                <motion.button
                  type="button"
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                  whileHover={!isSubmitting ? { scale: 1.02 } : {}}
                  whileTap={!isSubmitting ? { scale: 0.98 } : {}}
                >
                  Cancel
                </motion.button>
              </>
            ) : (
              <motion.button
                type="button"
                onClick={onClose}
                className="w-full px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-100 transition-all duration-200"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Close
              </motion.button>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default EditDonationModal;



