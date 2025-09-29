import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import MapSelector from './MapSelector';
import { donorAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

/**
 * Premium Elegant DonorForm Component
 * 
 * A stunning, interactive form for food donors with:
 * - Premium animations and micro-interactions
 * - Elegant glass morphism design
 * - Floating background elements
 * - Interactive map integration
 * - Advanced form states and feedback
 * - Smooth hover and focus effects  nnjhu
 */

const SimpleDonorForm = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  // Form state management
  const [formData, setFormData] = useState({
    foodType: '',
    quantity: '',
    expiryDateTime: '',
    pickupAddress: '',
    city: '',
    description: '',
    location: null
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [focusedField, setFocusedField] = useState(null);
  const [completedFields, setCompletedFields] = useState(new Set());

  // Calculate form completion percentage
  const requiredFields = ['foodType', 'quantity', 'expiryDateTime', 'pickupAddress', 'city', 'location'];
  const completionPercentage = (completedFields.size / requiredFields.length) * 100;

  // Update completed fields when form data changes
  useEffect(() => {
    const newCompletedFields = new Set();
    requiredFields.forEach(field => {
      if (field === 'location') {
        if (formData[field] && formData[field].lat && formData[field].lng) {
          newCompletedFields.add(field);
        }
      } else if (formData[field] && formData[field].toString().trim()) {
        newCompletedFields.add(field);
      }
    });
    setCompletedFields(newCompletedFields);
  }, [formData]);

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle location selection from map
  const handleLocationSelect = useCallback((location) => {
    setFormData(prev => ({
      ...prev,
      location
    }));
  }, []);

  // Handle field focus
  const handleFieldFocus = (fieldName) => {
    setFocusedField(fieldName);
  };

  const handleFieldBlur = () => {
    setFocusedField(null);
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      // Validate form data
      if (!formData.foodType || !formData.quantity || !formData.expiryDateTime || !formData.pickupAddress || !formData.city) {
        throw new Error('Please fill in all required fields');
      }

      // Validate address length (backend requires minimum 10 characters)
      if (formData.pickupAddress.trim().length < 10) {
        throw new Error('Pickup address must be at least 10 characters long');
      }

      // Validate city field
      if (formData.city.trim().length < 2) {
        throw new Error('Please provide a valid city name');
      }

      // Validate expiry date is in the future
      const expiryDate = new Date(formData.expiryDateTime);
      if (expiryDate <= new Date()) {
        throw new Error('Expiry date must be in the future');
      }

      // Validate location is selected
      if (!formData.location || !formData.location.lat || !formData.location.lng) {
        throw new Error('Please select a pickup location on the map');
      }

      // Prepare donation data for API
      const donationData = {
        foodType: formData.foodType,
        quantity: formData.quantity,
        expiryDateTime: formData.expiryDateTime,
        location: {
          address: formData.pickupAddress,
          city: formData.city,
          coordinates: formData.location ? {
            lat: formData.location.lat,
            lng: formData.location.lng
          } : null
        },
        description: formData.description || '',
        notes: formData.description || ''
      };

      console.log('\n🔵 === FRONTEND DONATION SUBMISSION ===');
      console.log('📋 Donation data to submit:', JSON.stringify(donationData, null, 2));
      console.log('🔑 Auth token exists:', !!localStorage.getItem('authToken'));
      console.log('👤 User context:', user);
      console.log('🕐 Submission timestamp:', new Date().toISOString());

      // Call the actual donation creation API
      console.log('🚀 Making API call to donorAPI.createDonation...');
      const response = await donorAPI.createDonation(donationData);
      
      console.log('✅ API Response received:', response);
      console.log('📊 Response structure:', Object.keys(response || {}));
      
      setIsSubmitting(false);
      setShowSuccess(true);
      
      // Reset form after successful submission
      setFormData({
        foodType: '',
        quantity: '',
        expiryDateTime: '',
        pickupAddress: '',
        city: '',
        description: '',
        location: null
      });
      setCompletedFields(new Set());

      // Hide success message after 4 seconds and redirect to dashboard
      setTimeout(() => {
        setShowSuccess(false);
        navigate('/donor-dashboard');
      }, 4000);

    } catch (error) {
      console.log('\n❌ === DONATION SUBMISSION ERROR ===');
      console.error('🚨 Full error object:', error);
      console.error('📄 Error message:', error.message);
      console.error('🌐 Network error details:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        headers: error.response?.headers
      });
      console.error('🔍 Error stack:', error.stack);
      
      setSubmitError(error.message || 'Failed to submit donation. Please try again.');
      setIsSubmitting(false);
    }
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        ease: [0.6, -0.05, 0.01, 0.99],
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { 
        duration: 0.5,
        ease: [0.6, -0.05, 0.01, 0.99]
      }
    }
  };

  const fieldVariants = {
    idle: { scale: 1, boxShadow: "0 4px 20px rgba(0,0,0,0.08)" },
    focused: { 
      scale: 1.02, 
      boxShadow: "0 8px 40px rgba(34, 197, 94, 0.15)",
      transition: { duration: 0.3 }
    }
  };

  const buttonVariants = {
    idle: { scale: 1, y: 0 },
    hover: { 
      scale: 1.05, 
      y: -2,
      transition: { duration: 0.2 }
    },
    tap: { scale: 0.98, y: 0 }
  };

  const progressVariants = {
    hidden: { width: 0 },
    visible: { 
      width: `${completionPercentage}%`,
      transition: { duration: 0.8, ease: "easeOut" }
    }
  };

  // Floating background elements
  const FloatingShape = ({ children, className, delay = 0 }) => (
    <motion.div
      className={`floating-shape ${className}`}
      initial={{ opacity: 0, scale: 0 }}
      animate={{ 
        opacity: 0.1, 
        scale: 1,
        y: [0, -20, 0],
        rotate: [0, 5, -5, 0]
      }}
      transition={{
        opacity: { delay, duration: 1 },
        scale: { delay, duration: 1 },
        y: { delay: delay + 1, duration: 6, repeat: Infinity, ease: "easeInOut" },
        rotate: { delay: delay + 1, duration: 8, repeat: Infinity, ease: "easeInOut" }
      }}
    >
      {children}
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 relative overflow-hidden">
      {/* Back to Dashboard Button */}
      <motion.button
        onClick={() => navigate('/donor-dashboard')}
        className="absolute top-6 right-6 bg-white/90 backdrop-blur-sm hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 font-medium text-sm border border-gray-200/50 z-50"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.4 }}
        whileHover={{ scale: 1.05, y: -2 }}
        whileTap={{ scale: 0.95 }}
        aria-label="Back to Dashboard"
      >
        <div className="flex items-center space-x-2">
          <span>← Dashboard</span>
        </div>
      </motion.button>

      {/* Floating Background Elements */}
      <FloatingShape className="top-20 left-10 text-6xl" delay={0}>🥗</FloatingShape>
      <FloatingShape className="top-40 right-20 text-5xl" delay={0.5}>🍎</FloatingShape>
      <FloatingShape className="bottom-40 left-20 text-7xl" delay={1}>🥕</FloatingShape>
      <FloatingShape className="bottom-20 right-10 text-4xl" delay={1.5}>🌱</FloatingShape>
      <FloatingShape className="top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-8xl" delay={2}>🍽️</FloatingShape>

      {/* Main Content */}
      <div className="relative z-10 py-12 px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="max-w-3xl mx-auto"
        >
          {/* Header Section */}
          <motion.div variants={itemVariants} className="text-center mb-12">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="inline-block mb-6"
            >
              <div className="w-20 h-20 bg-gradient-to-r from-green-400 to-green-600 rounded-full flex items-center justify-center text-3xl animate-pulse-glow">
                🍽️
              </div>
            </motion.div>
            
            <h1 className="text-5xl md:text-6xl font-bold gradient-text mb-4">
              Share Your Food
            </h1>
            <motion.p 
              className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              Transform leftover meals into hope. Every donation creates a ripple of kindness that feeds families and builds communities.
            </motion.p>
          </motion.div>

          {/* Progress Bar */}
          <motion.div variants={itemVariants} className="mb-8">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-gray-600">Form Completion</span>
              <span className="text-sm font-bold text-green-600">{Math.round(completionPercentage)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-green-400 to-green-600"
                variants={progressVariants}
                initial="hidden"
                animate="visible"
              />
            </div>
          </motion.div>

          {/* Success Toast */}
          <AnimatePresence>
            {showSuccess && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8, y: -50, x: "-50%" }}
                animate={{ opacity: 1, scale: 1, y: 0, x: "-50%" }}
                exit={{ opacity: 0, scale: 0.8, y: -50, x: "-50%" }}
                className="fixed top-8 left-1/2 z-50 glass-effect bg-green-500/90 text-white px-8 py-4 rounded-2xl shadow-2xl"
              >
                <div className="flex items-center space-x-3">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 0.5 }}
                    className="text-2xl"
                  >
                    ✅
                  </motion.div>
                  <div>
                    <p className="font-semibold text-black">Donation Submitted Successfully!</p>
                    <p className="text-sm opacity-90 text-black">Redirecting to dashboard...</p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Error Toast */}
            {submitError && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8, y: -50, x: "-50%" }}
                animate={{ opacity: 1, scale: 1, y: 0, x: "-50%" }}
                exit={{ opacity: 0, scale: 0.8, y: -50, x: "-50%" }}
                className="fixed top-8 left-1/2 z-50 glass-effect bg-red-500/90 text-white px-8 py-4 rounded-2xl shadow-2xl"
              >
                <div className="flex items-center space-x-3">
                  <div className="text-2xl">❌</div>
                  <div>
                    <p className="font-semibold text-white">Submission Failed</p>
                    <p className="text-sm opacity-90 text-white">{submitError}</p>
                  </div>
                  <button
                    onClick={() => setSubmitError(null)}
                    className="ml-4 text-white hover:text-gray-200"
                  >
                    ✕
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Main Form Card */}
          <motion.div
            variants={itemVariants}
            className="glass-effect rounded-3xl p-8 md:p-12 card-shadow relative overflow-hidden"
          >
            {/* Decorative elements */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-400 to-green-600"></div>
            
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Food Type Selection */}
              <motion.div 
                variants={itemVariants}
                className="group"
              >
                <label 
                  htmlFor="foodType" 
                  className="block text-sm font-bold text-gray-700 mb-3 group-hover:text-green-600 transition-colors duration-300"
                >
                  Food Type *
                  {completedFields.has('foodType') && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="inline-block ml-2 text-green-500"
                    >
                      ✓
                    </motion.span>
                  )}
                </label>
                <motion.select
                  id="foodType"
                  name="foodType"
                  value={formData.foodType}
                  onChange={handleInputChange}
                  onFocus={() => handleFieldFocus('foodType')}
                  onBlur={handleFieldBlur}
                  required
                  variants={fieldVariants}
                  animate={focusedField === 'foodType' ? 'focused' : 'idle'}
                  className="w-full px-6 py-4 border-2 border-gray-200 rounded-2xl input-focus bg-white/50 backdrop-blur-sm text-gray-800 font-medium appearance-none cursor-pointer hover:border-green-300 transition-all duration-300"
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e")`,
                    backgroundPosition: 'right 1rem center',
                    backgroundRepeat: 'no-repeat',
                    backgroundSize: '1.5em 1.5em'
                  }}
                >
                  <option value="">Choose your food type</option>
                  <option value="Cooked Meals">🍽️ Cooked Meals</option>
                  <option value="Fresh Produce">🥗 Fresh Produce</option>
                  <option value="Packaged Food">📦 Packaged Food</option>
                  <option value="Dairy Products">🥛 Dairy Products</option>
                  <option value="Baked Goods">🍞 Baked Goods</option>
                  <option value="Beverages">🥤 Beverages</option>
                  <option value="Canned Goods">🥫 Canned Goods</option>
                  <option value="Frozen Items">🧊 Frozen Items</option>
                </motion.select>
              </motion.div>

              {/* Quantity Input */}
              <motion.div 
                variants={itemVariants}
                className="group"
              >
                <label 
                  htmlFor="quantity" 
                  className="block text-sm font-bold text-gray-700 mb-3 group-hover:text-green-600 transition-colors duration-300"
                >
                  Number of Servings *
                  {completedFields.has('quantity') && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="inline-block ml-2 text-green-500"
                    >
                      ✓
                    </motion.span>
                  )}
                </label>
                <motion.div className="relative">
                  <motion.input
                    type="number"
                    id="quantity"
                    name="quantity"
                    value={formData.quantity}
                    onChange={handleInputChange}
                    onFocus={() => handleFieldFocus('quantity')}
                    onBlur={handleFieldBlur}
                    min="1"
                    max="500"
                    required
                    placeholder="e.g., 10 people"
                    variants={fieldVariants}
                    animate={focusedField === 'quantity' ? 'focused' : 'idle'}
                    className="w-full px-6 py-4 border-2 border-gray-200 rounded-2xl input-focus bg-white/50 backdrop-blur-sm text-gray-800 font-medium hover:border-green-300 transition-all duration-300 pr-12"
                  />
                  <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-green-500 text-xl">
                    👥
                  </div>
                </motion.div>
                <p className="text-xs text-gray-500 mt-2 ml-2">How many people will this food serve?</p>
              </motion.div>

              {/* Expiry Date and Time */}
              <motion.div 
                variants={itemVariants}
                className="group"
              >
                <label 
                  htmlFor="expiryDateTime" 
                  className="block text-sm font-bold text-gray-700 mb-3 group-hover:text-green-600 transition-colors duration-300"
                >
                  Best Before (Date & Time) *
                  {completedFields.has('expiryDateTime') && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="inline-block ml-2 text-green-500"
                    >
                      ✓
                    </motion.span>
                  )}
                </label>
                <motion.div className="relative">
                  <motion.input
                    type="datetime-local"
                    id="expiryDateTime"
                    name="expiryDateTime"
                    value={formData.expiryDateTime}
                    onChange={handleInputChange}
                    onFocus={() => handleFieldFocus('expiryDateTime')}
                    onBlur={handleFieldBlur}
                    required
                    min={new Date().toISOString().slice(0, 16)}
                    variants={fieldVariants}
                    animate={focusedField === 'expiryDateTime' ? 'focused' : 'idle'}
                    className="w-full px-6 py-4 border-2 border-gray-200 rounded-2xl input-focus bg-white/50 backdrop-blur-sm text-gray-800 font-medium hover:border-green-300 transition-all duration-300 pr-12"
                  />
                  <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-green-500 text-xl">
                    ⏰
                  </div>
                </motion.div>
                <p className="text-xs text-gray-500 mt-2 ml-2">When should this food be consumed by?</p>
              </motion.div>

              {/* Pickup Address */}
              <motion.div 
                variants={itemVariants}
                className="group"
              >
                <label 
                  htmlFor="pickupAddress" 
                  className="block text-sm font-bold text-gray-700 mb-3 group-hover:text-green-600 transition-colors duration-300"
                >
                  Pickup Address *
                  {completedFields.has('pickupAddress') && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="inline-block ml-2 text-green-500"
                    >
                      ✓
                    </motion.span>
                  )}
                </label>
                <motion.textarea
                  id="pickupAddress"
                  name="pickupAddress"
                  value={formData.pickupAddress}
                  onChange={handleInputChange}
                  onFocus={() => handleFieldFocus('pickupAddress')}
                  onBlur={handleFieldBlur}
                  required
                  rows="4"
                  placeholder="Enter your complete address with landmarks for easy pickup..."
                  variants={fieldVariants}
                  animate={focusedField === 'pickupAddress' ? 'focused' : 'idle'}
                  className="w-full px-6 py-4 border-2 border-gray-200 rounded-2xl input-focus bg-white/50 backdrop-blur-sm text-gray-800 font-medium hover:border-green-300 transition-all duration-300 resize-none"
                />
                <p className="text-xs text-gray-500 mt-2 ml-2">Provide detailed address including landmarks for our pickup team</p>
              </motion.div>

              {/* City */}
              <motion.div 
                variants={itemVariants}
                className="group"
              >
                <label 
                  htmlFor="city" 
                  className="block text-sm font-bold text-gray-700 mb-3 group-hover:text-green-600 transition-colors duration-300"
                >
                  City *
                  {completedFields.has('city') && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="inline-block ml-2 text-green-500"
                    >
                      ✓
                    </motion.span>
                  )}
                </label>
                <motion.input
                  id="city"
                  name="city"
                  type="text"
                  value={formData.city}
                  onChange={handleInputChange}
                  onFocus={() => handleFieldFocus('city')}
                  onBlur={handleFieldBlur}
                  required
                  placeholder="Enter your city (e.g., New Delhi, Mumbai, Bangalore)"
                  variants={fieldVariants}
                  animate={focusedField === 'city' ? 'focused' : 'idle'}
                  className="w-full px-6 py-4 border-2 border-gray-200 rounded-2xl input-focus bg-white/50 backdrop-blur-sm text-gray-800 font-medium hover:border-green-300 transition-all duration-300"
                />
                <p className="text-xs text-gray-500 mt-2 ml-2">This helps us rank you within your city and assign local NGOs</p>
              </motion.div>

              {/* Food Description (Optional) */}
              <motion.div 
                variants={itemVariants}
                className="group"
              >
                <label 
                  htmlFor="description" 
                  className="block text-sm font-bold text-gray-700 mb-3 group-hover:text-green-600 transition-colors duration-300"
                >
                  Food Description (Optional)
                  {formData.description && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="inline-block ml-2 text-green-500"
                    >
                      ✓
                    </motion.span>
                  )}
                </label>
                <motion.textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  onFocus={() => handleFieldFocus('description')}
                  onBlur={handleFieldBlur}
                  rows="3"
                  placeholder="Tell us about the delicious food you're sharing..."
                  variants={fieldVariants}
                  animate={focusedField === 'description' ? 'focused' : 'idle'}
                  className="w-full px-6 py-4 border-2 border-gray-200 rounded-2xl input-focus bg-white/50 backdrop-blur-sm text-gray-800 font-medium hover:border-green-300 transition-all duration-300 resize-none"
                />
                <p className="text-xs text-gray-500 mt-2 ml-2">Help us understand what amazing food you're donating</p>
              </motion.div>

              {/* Pickup Location Map */}
              <motion.div 
                variants={itemVariants}
                className="group"
              >
                <label 
                  className="block text-sm font-bold text-gray-700 mb-3 group-hover:text-green-600 transition-colors duration-300"
                >
                  Pickup Location on Map *
                  {completedFields.has('location') && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="inline-block ml-2 text-green-500"
                    >
                      ✓
                    </motion.span>
                  )}
                </label>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8, duration: 0.6 }}
                  className="relative rounded-2xl overflow-hidden shadow-lg border-2 border-gray-200 hover:border-green-300 transition-all duration-300"
                >
                  <MapSelector 
                    onLocationSelect={handleLocationSelect}
                    selectedLocation={formData.location}
                  />
                </motion.div>
                <p className="text-xs text-gray-500 mt-2 ml-2">Click on the map to set your exact pickup location</p>
              </motion.div>

              {/* Submit Button */}
              <motion.div variants={itemVariants} className="pt-6">
                <motion.button
                  type="submit"
                  disabled={isSubmitting}
                  variants={buttonVariants}
                  initial="idle"
                  whileHover={!isSubmitting ? "hover" : "idle"}
                  whileTap={!isSubmitting ? "tap" : "idle"}
                  className={`w-full btn-primary relative overflow-hidden ${
                    isSubmitting 
                      ? 'opacity-70 cursor-not-allowed' 
                      : 'hover:shadow-2xl'
                  } flex items-center justify-center space-x-3 text-lg font-bold`}
                >
                  <AnimatePresence mode="wait">
                    {isSubmitting ? (
                      <motion.div
                        key="loading"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="flex items-center space-x-3"
                      >
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                          className="w-6 h-6 border-2 border-white border-t-transparent rounded-full"
                        />
                        <span>Submitting Your Donation...</span>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="submit"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="flex items-center space-x-3"
                      >
                        <motion.span
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ duration: 2, repeat: Infinity }}
                          className="text-2xl"
                        >
                          🤝
                        </motion.span>
                        <span>Share Food & Spread Joy</span>
                        <motion.span
                          animate={{ x: [0, 5, 0] }}
                          transition={{ duration: 1.5, repeat: Infinity }}
                          className="text-xl"
                        >
                          →
                        </motion.span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.button>
              </motion.div>
            </form>

            {/* Footer Message */}
            <motion.div 
              variants={itemVariants} 
              className="mt-8 pt-6 border-t border-gray-200/50 text-center"
            >
              <p className="text-gray-600 mb-4">
                ✨ Your donation can feed families and build stronger communities
              </p>
              <div className="flex justify-center space-x-8 text-sm text-gray-500">
                <motion.div 
                  whileHover={{ scale: 1.1, color: "#10b981" }}
                  className="flex items-center space-x-2 cursor-pointer"
                >
                  <span>🚀</span>
                  <span>Quick pickup</span>
                </motion.div>
                <motion.div 
                  whileHover={{ scale: 1.1, color: "#10b981" }}
                  className="flex items-center space-x-2 cursor-pointer"
                >
                  <span>🛡️</span>
                  <span>Safe & secure</span>
                </motion.div>
                <motion.div 
                  whileHover={{ scale: 1.1, color: "#10b981" }}
                  className="flex items-center space-x-2 cursor-pointer"
                >
                  <span>💚</span>
                  <span>Eco-friendly</span>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default SimpleDonorForm;