import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import MapSelector from './MapSelector';
import { validateFormData, validateField } from '../../utils/validation';
import { donorAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

/**
 * DonorForm Component
 * 
 * A responsive form for food donors to submit donation details.
 * Features:
 * - Food type selection (Veg/Non-Veg)
 * - Quantity input
 * - Expiry date and time
 * - Pickup address
 * - Interactive map for location selection
 * - Form validation with real-time feedback
 * - Smooth animations using Framer Motion
 * - Accessible form structure
 */

const DonorForm = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  // Form state management
  const [formData, setFormData] = useState({
    foodType: '',
    quantity: '',
    expiryDateTime: '',
    pickupAddress: '',
    description: '',
    location: null
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [touched, setTouched] = useState({});

  // Handle form input changes with validation
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    // Update form data
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear error for this field if it was touched
    if (touched[name]) {
      const error = validateField(name, value, formData);
      setFieldErrors(prev => ({
        ...prev,
        [name]: error
      }));
    }
  };

  // Handle field blur (when user leaves a field)
  const handleFieldBlur = (e) => {
    const { name, value } = e.target;
    
    // Mark field as touched
    setTouched(prev => ({
      ...prev,
      [name]: true
    }));

    // Validate field
    const error = validateField(name, value, formData);
    setFieldErrors(prev => ({
      ...prev,
      [name]: error
    }));
  };

  // Handle location selection from map
  const handleLocationSelect = (location) => {
    setFormData(prev => ({
      ...prev,
      location
    }));
    
    // Clear location error if it exists
    setFieldErrors(prev => ({
      ...prev,
      location: ''
    }));
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate entire form
    const validation = validateFormData(formData);
    
    if (!validation.isValid) {
      // Mark all fields as touched to show errors
      const touchedFields = Object.keys(formData).reduce((acc, key) => {
        acc[key] = true;
        return acc;
      }, {});
      
      setTouched(touchedFields);
      setFieldErrors(validation.errors);
      
      // Focus on first error field
      const firstErrorField = Object.keys(validation.errors)[0];
      const element = document.getElementById(firstErrorField);
      if (element) {
        element.focus();
      }
      
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      // Prepare donation data for API
      const donationData = {
        foodType: formData.foodType,
        quantity: formData.quantity,
        expiryDateTime: formData.expiryDateTime,
        location: {
          address: formData.pickupAddress,
          coordinates: formData.location?.coordinates || null
        },
        description: formData.description || '',
        notes: formData.description || ''
      };

      console.log('Submitting donation:', donationData);

      // Call the actual donation creation API
      const response = await donorAPI.createDonation(donationData);
      
      console.log('Donation created successfully:', response);
      
      setIsSubmitting(false);
      setShowSuccess(true);
      
      // Reset form after successful submission
      setFormData({
        foodType: '',
        quantity: '',
        expiryDateTime: '',
        pickupAddress: '',
        description: '',
        location: null
      });

      // Hide success message after 3 seconds and redirect to dashboard
      setTimeout(() => {
        setShowSuccess(false);
        navigate('/donor-dashboard');
      }, 3000);

    } catch (error) {
      console.error('Error submitting donation:', error);
      setSubmitError(error.message || 'Failed to submit donation. Please try again.');
      setIsSubmitting(false);
    }
  };

  // Animation variants for Framer Motion
  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: 'easeOut',
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4 }
    }
  };

  const buttonVariants = {
    idle: { scale: 1 },
    hover: { scale: 1.02 },
    tap: { scale: 0.98 }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 py-12 px-4 sm:px-6 lg:px-8 relative">
      {/* Skip Link for Screen Readers */}
      <a 
        href="#main-form" 
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-blue-600 text-white px-4 py-2 rounded-lg z-50"
      >
        Skip to main form
      </a>

      {/* Back to Dashboard Button */}
      <motion.button
        onClick={() => navigate('/donor-dashboard')}
        className="absolute top-6 right-6 bg-white/90 backdrop-blur-sm hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 font-medium text-sm border border-gray-200/50 z-40"
        variants={{
          idle: { scale: 1 },
          hover: { scale: 1.05, y: -2 },
          tap: { scale: 0.95 }
        }}
        initial="idle"
        whileHover="hover"
        whileTap="tap"
        aria-label="Back to Dashboard"
      >
        <div className="flex items-center space-x-2">
          <span>← Dashboard</span>
        </div>
      </motion.button>
      
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="max-w-2xl mx-auto"
      >
        {/* Header Section */}
        <motion.div variants={itemVariants} className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Share Your Food 🍽️
          </h1>
          <p className="text-lg text-gray-600">
            Help us connect your leftover food with those in need
          </p>
        </motion.div>

        {/* Success Toast */}
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: -20 }}
            className="fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg"
          >
            ✅ Donation submitted successfully! Redirecting...
          </motion.div>
        )}

        {/* Error Toast */}
        {submitError && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: -20 }}
            className="fixed top-4 right-4 z-50 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg max-w-sm"
          >
            <div className="flex items-center justify-between">
              <span>❌ {submitError}</span>
              <button
                onClick={() => setSubmitError(null)}
                className="ml-4 text-white hover:text-gray-200"
              >
                ✕
              </button>
            </div>
          </motion.div>
        )}

        {/* Main Form Card */}
        <motion.div
          variants={itemVariants}
          className="bg-white rounded-2xl shadow-xl p-8 card-shadow"
        >
          <form id="main-form" onSubmit={handleSubmit} className="space-y-6" role="form" aria-label="Food donation form">
            {/* Food Type Selection */}
            <motion.div variants={itemVariants}>
              <label 
                htmlFor="foodType" 
                className="block text-sm font-semibold text-gray-700 mb-2"
                aria-label="Select food type"
              >
                Food Type *
              </label>
              <select
                id="foodType"
                name="foodType"
                value={formData.foodType}
                onChange={handleInputChange}
                onBlur={handleFieldBlur}
                required
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent transition-all duration-200 ${
                  fieldErrors.foodType && touched.foodType
                    ? 'border-red-500 focus:ring-red-500' 
                    : 'border-gray-300 focus:ring-green-500'
                }`}
                aria-describedby="foodType-help foodType-error"
                aria-invalid={fieldErrors.foodType && touched.foodType ? 'true' : 'false'}
              >
                <option value="">Select food type</option>
                <option value="vegetarian">🥗 Vegetarian</option>
                <option value="non-vegetarian">🍖 Non-Vegetarian</option>
                <option value="vegan">🌱 Vegan</option>
                <option value="mixed">🍽️ Mixed</option>
              </select>
              {fieldErrors.foodType && touched.foodType && (
                <p id="foodType-error" className="text-red-500 text-xs mt-1 flex items-center">
                  <span className="mr-1">⚠️</span>
                  {fieldErrors.foodType}
                </p>
              )}
              <p id="foodType-help" className="text-xs text-gray-500 mt-1">
                Choose the type of food you're donating
              </p>
            </motion.div>

            {/* Quantity Input */}
            <motion.div variants={itemVariants}>
              <label 
                htmlFor="quantity" 
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Quantity (Number of servings) *
              </label>
              <input
                type="number"
                id="quantity"
                name="quantity"
                value={formData.quantity}
                onChange={handleInputChange}
                onBlur={handleFieldBlur}
                min="1"
                max="500"
                required
                placeholder="e.g., 10"
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent transition-all duration-200 ${
                  fieldErrors.quantity && touched.quantity
                    ? 'border-red-500 focus:ring-red-500' 
                    : 'border-gray-300 focus:ring-green-500'
                }`}
                aria-describedby="quantity-help quantity-error"
                aria-invalid={fieldErrors.quantity && touched.quantity ? 'true' : 'false'}
              />
              {fieldErrors.quantity && touched.quantity && (
                <p id="quantity-error" className="text-red-500 text-xs mt-1 flex items-center">
                  <span className="mr-1">⚠️</span>
                  {fieldErrors.quantity}
                </p>
              )}
              <p id="quantity-help" className="text-xs text-gray-500 mt-1">
                Approximate number of people this food can serve
              </p>
            </motion.div>

            {/* Expiry Date and Time */}
            <motion.div variants={itemVariants}>
              <label 
                htmlFor="expiryDateTime" 
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Best Before (Date & Time) *
              </label>
              <input
                type="datetime-local"
                id="expiryDateTime"
                name="expiryDateTime"
                value={formData.expiryDateTime}
                onChange={handleInputChange}
                onBlur={handleFieldBlur}
                required
                min={new Date().toISOString().slice(0, 16)}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent transition-all duration-200 ${
                  fieldErrors.expiryDateTime && touched.expiryDateTime
                    ? 'border-red-500 focus:ring-red-500' 
                    : 'border-gray-300 focus:ring-green-500'
                }`}
                aria-describedby="expiry-help expiry-error"
                aria-invalid={fieldErrors.expiryDateTime && touched.expiryDateTime ? 'true' : 'false'}
              />
              {fieldErrors.expiryDateTime && touched.expiryDateTime && (
                <p id="expiry-error" className="text-red-500 text-xs mt-1 flex items-center">
                  <span className="mr-1">⚠️</span>
                  {fieldErrors.expiryDateTime}
                </p>
              )}
              <p id="expiry-help" className="text-xs text-gray-500 mt-1">
                When should this food be consumed by?
              </p>
            </motion.div>

            {/* Pickup Address */}
            <motion.div variants={itemVariants}>
              <label 
                htmlFor="pickupAddress" 
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Pickup Address *
              </label>
              <textarea
                id="pickupAddress"
                name="pickupAddress"
                value={formData.pickupAddress}
                onChange={handleInputChange}
                onBlur={handleFieldBlur}
                required
                rows="3"
                placeholder="Enter your complete address for pickup..."
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent transition-all duration-200 resize-none ${
                  fieldErrors.pickupAddress && touched.pickupAddress
                    ? 'border-red-500 focus:ring-red-500' 
                    : 'border-gray-300 focus:ring-green-500'
                }`}
                aria-describedby="address-help address-error"
                aria-invalid={fieldErrors.pickupAddress && touched.pickupAddress ? 'true' : 'false'}
              />
              {fieldErrors.pickupAddress && touched.pickupAddress && (
                <p id="address-error" className="text-red-500 text-xs mt-1 flex items-center">
                  <span className="mr-1">⚠️</span>
                  {fieldErrors.pickupAddress}
                </p>
              )}
              <p id="address-help" className="text-xs text-gray-500 mt-1">
                Provide detailed address including landmarks
              </p>
            </motion.div>

            {/* Food Description (Optional) */}
            <motion.div variants={itemVariants}>
              <label 
                htmlFor="description" 
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Food Description (Optional)
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows="3"
                placeholder="Describe the food items (e.g., rice, curry, bread)..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 resize-none"
                aria-describedby="description-help"
              />
              <p id="description-help" className="text-xs text-gray-500 mt-1">
                Help NGOs understand what food you're donating
              </p>
            </motion.div>

            {/* Map Selector for Location */}
            <motion.div variants={itemVariants} className="mt-6">
              <MapSelector 
                onLocationSelect={handleLocationSelect}
                selectedLocation={formData.location}
              />
              {fieldErrors.location && (
                <p className="text-red-500 text-xs mt-2 flex items-center">
                  <span className="mr-1">⚠️</span>
                  {fieldErrors.location}
                </p>
              )}
            </motion.div>

            {/* Submit Button */}
            <motion.div variants={itemVariants} className="pt-4">
              <motion.button
                type="submit"
                disabled={isSubmitting}
                variants={buttonVariants}
                initial="idle"
                whileHover={!isSubmitting ? "hover" : "idle"}
                whileTap={!isSubmitting ? "tap" : "idle"}
                className={`w-full btn-primary ${
                  isSubmitting 
                    ? 'opacity-70 cursor-not-allowed' 
                    : 'hover:shadow-lg'
                } flex items-center justify-center space-x-2`}
                aria-label={isSubmitting ? "Submitting donation" : "Submit donation"}
              >
                {isSubmitting ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <span>🤝</span>
                    <span>Donate Food</span>
                  </>
                )}
              </motion.button>
            </motion.div>
          </form>

          {/* Additional Info */}
          <motion.div variants={itemVariants} className="mt-6 pt-6 border-t border-gray-200">
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-2">
                ✨ Your donation can make a difference
              </p>
              <div className="flex justify-center space-x-6 text-xs text-gray-500">
                <span>🚀 Quick pickup</span>
                <span>🛡️ Safe & secure</span>
                <span>💚 Eco-friendly</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default DonorForm;