import React, { useState, useEffect } from 'react';
import { motion, useAnimation } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Navigation from './Navigation';
import Footer from './Footer';

/**
 * ContactForm Component
 * 
 * Contact form with validation for the Contact Us section
 */
const ContactForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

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

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!formData.message.trim()) {
      newErrors.message = 'Message is required';
    } else if (formData.message.trim().length < 10) {
      newErrors.message = 'Message must be at least 10 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    
    // Simulate API call
    setTimeout(() => {
      console.log('Contact form submitted:', formData);
      setIsSubmitting(false);
      setIsSuccess(true);
      
      // Reset form
      setFormData({
        name: '',
        email: '',
        message: ''
      });

      // Hide success message after 5 seconds
      setTimeout(() => {
        setIsSuccess(false);
      }, 5000);
    }, 1500);
  };

  if (isSuccess) {
    return (
      <motion.div
        className="text-center py-8"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="text-6xl mb-4">✅</div>
        <h3 className="text-2xl font-bold text-green-600 mb-2">Message Sent!</h3>
        <p className="text-gray-600">
          Thank you for reaching out. We'll get back to you within 24 hours.
        </p>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      
      {/* Name Field */}
      <div>
        <label htmlFor="contact-name" className="block text-sm font-medium text-gray-700 mb-2">
          Name <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          id="contact-name"
          name="name"
          value={formData.name}
          onChange={handleInputChange}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 hover:border-green-300 ${
            errors.name ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder="Your full name"
          aria-describedby={errors.name ? "name-error" : undefined}
        />
        {errors.name && (
          <p id="name-error" className="mt-1 text-sm text-red-600">
            {errors.name}
          </p>
        )}
      </div>

      {/* Email Field */}
      <div>
        <label htmlFor="contact-email" className="block text-sm font-medium text-gray-700 mb-2">
          Email <span className="text-red-500">*</span>
        </label>
        <input
          type="email"
          id="contact-email"
          name="email"
          value={formData.email}
          onChange={handleInputChange}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 hover:border-green-300 ${
            errors.email ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder="your.email@example.com"
          aria-describedby={errors.email ? "email-error" : undefined}
        />
        {errors.email && (
          <p id="email-error" className="mt-1 text-sm text-red-600">
            {errors.email}
          </p>
        )}
      </div>

      {/* Message Field */}
      <div>
        <label htmlFor="contact-message" className="block text-sm font-medium text-gray-700 mb-2">
          Message <span className="text-red-500">*</span>
        </label>
        <textarea
          id="contact-message"
          name="message"
          value={formData.message}
          onChange={handleInputChange}
          rows={4}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 resize-none hover:border-green-300 ${
            errors.message ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder="Tell us how we can help you..."
          aria-describedby={errors.message ? "message-error" : undefined}
        />
        {errors.message && (
          <p id="message-error" className="mt-1 text-sm text-red-600">
            {errors.message}
          </p>
        )}
      </div>

      {/* Submit Button */}
      <motion.button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white py-3 px-6 rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
        whileHover={!isSubmitting ? { scale: 1.02, y: -2 } : {}}
        whileTap={!isSubmitting ? { scale: 0.98 } : {}}
      >
        {isSubmitting ? (
          <div className="flex items-center justify-center space-x-2">
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            <span>Sending...</span>
          </div>
        ) : (
          'Send Message'
        )}
      </motion.button>
    </form>
  );
};

/**
 * LandingPage Component
 * 
 * Main landing page for the Food Donation & NGO Connect Platform.
 * Features:
 * - Hero section with role selection (Donor/NGO)
 * - Impact statistics showcase
 * - Smooth animations and transitions
 * - Responsive design
 * - 3D background placeholder
 * - Call-to-action buttons for user onboarding
 */

const LandingPage = () => {
  const navigate = useNavigate();
  const [impactStats, setImpactStats] = useState({
    mealsThisMonth: 0,
    foodSavedKg: 0,
    ngosOnboarded: 0
  });

  const controls = useAnimation();

  // Simulate real-time impact stats (placeholder for backend integration)
  useEffect(() => {
    const targetStats = {
      mealsThisMonth: 15420,
      foodSavedKg: 8750,
      ngosOnboarded: 342
    };

    // Animate numbers counting up
    const animateStats = async () => {
      const duration = 2000; // 2 seconds
      const steps = 50;
      const interval = duration / steps;

      for (let i = 0; i <= steps; i++) {
        setTimeout(() => {
          setImpactStats({
            mealsThisMonth: Math.floor((targetStats.mealsThisMonth * i) / steps),
            foodSavedKg: Math.floor((targetStats.foodSavedKg * i) / steps),
            ngosOnboarded: Math.floor((targetStats.ngosOnboarded * i) / steps)
          });
        }, interval * i);
      }
    };

    // Trigger animation when stats section comes into view
    animateStats();
  }, []);

  // Animation variants for different sections
  const heroVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        ease: "easeOut",
        staggerChildren: 0.3
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: "easeOut" }
    }
  };

  const buttonVariants = {
    idle: { scale: 1, y: 0 },
    hover: { 
      scale: 1.05, 
      y: -5,
      transition: { duration: 0.2 }
    },
    tap: { scale: 0.95 }
  };

  const statsVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.6,
        staggerChildren: 0.2
      }
    }
  };

  // Handle role selection navigation
  const handleRoleSelection = (role) => {
    console.log(`Navigating to ${role} flow...`);
    // Navigate to auth page with role parameter
    navigate(`/auth?role=${role.toLowerCase()}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 relative overflow-hidden">
      
      {/* Navigation */}
      <Navigation />

      {/* 3D Background Placeholder */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        {/* Placeholder for react-three-fiber 3D background */}
        <div className="absolute top-20 left-10 w-32 h-32 bg-gradient-to-br from-green-200 to-emerald-200 rounded-full blur-xl animate-pulse"></div>
        <div className="absolute top-40 right-20 w-24 h-24 bg-gradient-to-br from-blue-200 to-cyan-200 rounded-full blur-xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute bottom-40 left-20 w-28 h-28 bg-gradient-to-br from-orange-200 to-yellow-200 rounded-full blur-xl animate-pulse" style={{ animationDelay: '2s' }}></div>
        <div className="absolute bottom-20 right-10 w-20 h-20 bg-gradient-to-br from-purple-200 to-pink-200 rounded-full blur-xl animate-pulse" style={{ animationDelay: '3s' }}></div>
      </div>

      {/* Floating Food Icons */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.div
          className="absolute top-32 left-16 text-4xl opacity-20"
          animate={{ 
            y: [0, -20, 0],
            rotate: [0, 5, -5, 0]
          }}
          transition={{ 
            duration: 6, 
            repeat: Infinity, 
            ease: "easeInOut" 
          }}
        >
          🥗
        </motion.div>
        <motion.div
          className="absolute top-48 right-24 text-3xl opacity-20"
          animate={{ 
            y: [0, -15, 0],
            rotate: [0, -3, 3, 0]
          }}
          transition={{ 
            duration: 5, 
            repeat: Infinity, 
            ease: "easeInOut",
            delay: 1
          }}
        >
          🍎
        </motion.div>
        <motion.div
          className="absolute bottom-48 left-24 text-5xl opacity-20"
          animate={{ 
            y: [0, -25, 0],
            rotate: [0, 8, -8, 0]
          }}
          transition={{ 
            duration: 7, 
            repeat: Infinity, 
            ease: "easeInOut",
            delay: 2
          }}
        >
          🥕
        </motion.div>
        <motion.div
          className="absolute bottom-32 right-16 text-2xl opacity-20"
          animate={{ 
            y: [0, -10, 0],
            rotate: [0, -5, 5, 0]
          }}
          transition={{ 
            duration: 4, 
            repeat: Infinity, 
            ease: "easeInOut",
            delay: 3
          }}
        >
          🌱
        </motion.div>
      </div>

      {/* Main Content */}
      <main className="relative z-10 pt-16">
        
        {/* Hero Section */}
        <section id="home" className="min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8">
          <motion.div
            className="max-w-4xl mx-auto text-center"
            variants={heroVariants}
            initial="hidden"
            animate="visible"
          >
            
            {/* Main Headline */}
            <motion.h1 
              className="text-4xl md:text-6xl font-bold mb-6"
              variants={itemVariants}
            >
              <span className="bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 bg-clip-text text-transparent">
                Share Food,
              </span>
              <br />
              <span className="text-gray-800">
                Share Hope
              </span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p 
              className="text-xl md:text-2xl text-gray-600 mb-12 max-w-2xl mx-auto leading-relaxed"
              variants={itemVariants}
            >
              Bridge the gap between surplus food and those in need. 
              Join our community of donors and NGOs making a real difference.
            </motion.p>

            {/* Role Selection Buttons */}
            <motion.div 
              className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-16"
              variants={itemVariants}
            >
              
              {/* Donor Button */}
              <motion.button
                onClick={() => handleRoleSelection('Donor')}
                className="group relative bg-gradient-to-r from-green-500 to-emerald-500 text-white px-8 py-4 rounded-2xl font-bold text-lg shadow-xl hover:shadow-2xl transition-all duration-300 min-w-[200px]"
                variants={buttonVariants}
                initial="idle"
                whileHover="hover"
                whileTap="tap"
                aria-label="Register as a food donor"
              >
                <div className="flex items-center justify-center space-x-3">
                  <span className="text-2xl group-hover:scale-110 transition-transform duration-200">🤝</span>
                  <div>
                    <div className="font-bold">I am a Donor</div>
                    <div className="text-sm opacity-90">Share surplus food</div>
                  </div>
                </div>
                
                {/* Button Glow Effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-green-400 to-emerald-400 rounded-2xl opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
              </motion.button>

              {/* NGO Button */}
              <motion.button
                onClick={() => handleRoleSelection('NGO')}
                className="group relative bg-gradient-to-r from-blue-500 to-indigo-500 text-white px-8 py-4 rounded-2xl font-bold text-lg shadow-xl hover:shadow-2xl transition-all duration-300 min-w-[200px]"
                variants={buttonVariants}
                initial="idle"
                whileHover="hover"
                whileTap="tap"
                aria-label="Register as an NGO"
              >
                <div className="flex items-center justify-center space-x-3">
                  <span className="text-2xl group-hover:scale-110 transition-transform duration-200">🏢</span>
                  <div>
                    <div className="font-bold">I am an NGO</div>
                    <div className="text-sm opacity-90">Collect donations</div>
                  </div>
                </div>
                
                {/* Button Glow Effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-indigo-400 rounded-2xl opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
              </motion.button>
            </motion.div>

            {/* How It Works Quick Preview */}
            <motion.div 
              className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-8 text-gray-600"
              variants={itemVariants}
            >
              <div className="flex items-center space-x-2">
                <span className="text-2xl">📱</span>
                <span className="font-medium">Easy Registration</span>
              </div>
              <div className="hidden sm:block text-gray-400">→</div>
              <div className="flex items-center space-x-2">
                <span className="text-2xl">🗺️</span>
                <span className="font-medium">Find Nearby</span>
              </div>
              <div className="hidden sm:block text-gray-400">→</div>
              <div className="flex items-center space-x-2">
                <span className="text-2xl">❤️</span>
                <span className="font-medium">Make Impact</span>
              </div>
            </motion.div>
          </motion.div>
        </section>

        {/* Impact Statistics Section */}
        <section id="impact" className="py-20 bg-white/50 backdrop-blur-sm">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            
            {/* Section Header */}
            <motion.div
              className="text-center mb-16"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
                Our Impact This Month
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Together, we're making a real difference in fighting food waste and hunger
              </p>
            </motion.div>

            {/* Statistics Grid */}
            <motion.div
              className="grid grid-cols-1 md:grid-cols-3 gap-8"
              variants={statsVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              
              {/* Meals Donated */}
              <motion.div
                className="bg-white rounded-2xl p-8 text-center shadow-lg hover:shadow-xl transition-shadow duration-300"
                variants={itemVariants}
                whileHover={{ scale: 1.05, y: -10 }}
              >
                <div className="text-4xl mb-4">🍽️</div>
                <div className="text-3xl md:text-4xl font-bold text-green-600 mb-2">
                  {impactStats.mealsThisMonth.toLocaleString()}
                </div>
                <div className="text-lg font-semibold text-gray-800 mb-1">Meals Donated</div>
                <div className="text-sm text-gray-600">This month alone</div>
              </motion.div>

              {/* Food Saved */}
              <motion.div
                className="bg-white rounded-2xl p-8 text-center shadow-lg hover:shadow-xl transition-shadow duration-300"
                variants={itemVariants}
                whileHover={{ scale: 1.05, y: -10 }}
              >
                <div className="text-4xl mb-4">⚖️</div>
                <div className="text-3xl md:text-4xl font-bold text-blue-600 mb-2">
                  {impactStats.foodSavedKg.toLocaleString()} kg
                </div>
                <div className="text-lg font-semibold text-gray-800 mb-1">Food Saved</div>
                <div className="text-sm text-gray-600">From going to waste</div>
              </motion.div>

              {/* NGOs Onboarded */}
              <motion.div
                className="bg-white rounded-2xl p-8 text-center shadow-lg hover:shadow-xl transition-shadow duration-300"
                variants={itemVariants}
                whileHover={{ scale: 1.05, y: -10 }}
              >
                <div className="text-4xl mb-4">🏢</div>
                <div className="text-3xl md:text-4xl font-bold text-purple-600 mb-2">
                  {impactStats.ngosOnboarded.toLocaleString()}
                </div>
                <div className="text-lg font-semibold text-gray-800 mb-1">NGOs Connected</div>
                <div className="text-sm text-gray-600">Active partners</div>
              </motion.div>
            </motion.div>

            {/* Call to Action */}
            <motion.div
              className="text-center mt-16"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <p className="text-lg text-gray-600 mb-6">
                Ready to be part of the solution?
              </p>
              <motion.button
                className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-8 py-3 rounded-full font-semibold text-lg shadow-lg hover:shadow-xl transition-all duration-300"
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                aria-label="Get started with Food Connect"
              >
                Get Started Today
              </motion.button>
            </motion.div>
          </div>
        </section>

        {/* About Us Section */}
        <section id="about" className="py-20 bg-gray-50">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            
            {/* Section Header */}
            <motion.div
              className="text-center mb-16"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
                About Food Connect
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Building bridges between abundance and need
              </p>
            </motion.div>

            {/* Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              
              {/* Text Content */}
              <motion.div
                className="space-y-6"
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
              >
                <motion.div 
                  className="bg-white rounded-2xl p-8 shadow-lg"
                  whileHover={{ 
                    scale: 1.05, 
                    y: -10,
                    boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)"
                  }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                >
                  <h3 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
                    <motion.span 
                      className="text-3xl mr-3"
                      whileHover={{ 
                        scale: 1.2, 
                        rotate: [0, -10, 10, 0],
                        transition: { duration: 0.5 }
                      }}
                    >
                      🌟
                    </motion.span>
                    Our Mission
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    Food Connect was born from a simple yet powerful vision: to eliminate food waste while addressing hunger in our communities. We believe that every meal matters, and through technology, we can create meaningful connections between those who have surplus food and organizations dedicated to helping those in need.
                  </p>
                </motion.div>

                <motion.div 
                  className="bg-white rounded-2xl p-8 shadow-lg"
                  whileHover={{ 
                    scale: 1.05, 
                    y: -10,
                    boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)"
                  }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                >
                  <h3 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
                    <motion.span 
                      className="text-3xl mr-3"
                      whileHover={{ 
                        scale: 1.2, 
                        rotate: [0, -10, 10, 0],
                        transition: { duration: 0.5 }
                      }}
                    >
                      🤝
                    </motion.span>
                    How We Work
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    Our platform seamlessly connects food donors—from restaurants and caterers to individuals with leftover meals—with verified NGOs and charitable organizations. Through our intelligent matching system, we ensure that surplus food reaches the right hands quickly and efficiently, turning potential waste into hope and nourishment.
                  </p>
                </motion.div>

                <motion.div 
                  className="bg-white rounded-2xl p-8 shadow-lg"
                  whileHover={{ 
                    scale: 1.05, 
                    y: -10,
                    boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)"
                  }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                >
                  <h3 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
                    <motion.span 
                      className="text-3xl mr-3"
                      whileHover={{ 
                        scale: 1.2, 
                        rotate: [0, -10, 10, 0],
                        transition: { duration: 0.5 }
                      }}
                    >
                      🚀
                    </motion.span>
                    Our Impact
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    Since our launch, we've facilitated thousands of successful food donations, saved tons of food from landfills, and helped feed countless individuals and families. Every donation, no matter how small, contributes to a larger movement of compassion and sustainability that's transforming communities across the globe.
                  </p>
                </motion.div>
              </motion.div>

              {/* Visual Content */}
              <motion.div
                className="relative"
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.2 }}
              >
                <div className="bg-gradient-to-br from-green-100 to-emerald-100 rounded-3xl p-8 shadow-xl">
                  
                  {/* Animated Icons */}
                  <div className="grid grid-cols-3 gap-8 mb-8">
                    <motion.div
                      className="text-center"
                      animate={{ y: [0, -10, 0] }}
                      transition={{ duration: 3, repeat: Infinity, delay: 0 }}
                    >
                      <div className="text-6xl mb-2">🍽️</div>
                      <p className="text-sm font-medium text-gray-700">Donors</p>
                    </motion.div>
                    <motion.div
                      className="text-center"
                      animate={{ y: [0, -10, 0] }}
                      transition={{ duration: 3, repeat: Infinity, delay: 1 }}
                    >
                      <div className="text-6xl mb-2">🔄</div>
                      <p className="text-sm font-medium text-gray-700">Connect</p>
                    </motion.div>
                    <motion.div
                      className="text-center"
                      animate={{ y: [0, -10, 0] }}
                      transition={{ duration: 3, repeat: Infinity, delay: 2 }}
                    >
                      <div className="text-6xl mb-2">🏢</div>
                      <p className="text-sm font-medium text-gray-700">NGOs</p>
                    </motion.div>
                  </div>

                  {/* Values */}
                  <div className="space-y-4">
                    <motion.div
                      className="flex items-center space-x-3 bg-white/70 rounded-lg p-4"
                      whileHover={{ scale: 1.02 }}
                      transition={{ duration: 0.2 }}
                    >
                      <span className="text-2xl">🌱</span>
                      <span className="font-semibold text-gray-800">Sustainability</span>
                    </motion.div>
                    <motion.div
                      className="flex items-center space-x-3 bg-white/70 rounded-lg p-4"
                      whileHover={{ scale: 1.02 }}
                      transition={{ duration: 0.2 }}
                    >
                      <span className="text-2xl">❤️</span>
                      <span className="font-semibold text-gray-800">Compassion</span>
                    </motion.div>
                    <motion.div
                      className="flex items-center space-x-3 bg-white/70 rounded-lg p-4"
                      whileHover={{ scale: 1.02 }}
                      transition={{ duration: 0.2 }}
                    >
                      <span className="text-2xl">🌍</span>
                      <span className="font-semibold text-gray-800">Community</span>
                    </motion.div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Contact Us Section */}
        <section id="contact" className="py-20 bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            
            {/* Section Header */}
            <motion.div
              className="text-center mb-16"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
                Get In Touch
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Have questions or want to learn more? We'd love to hear from you.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              
              {/* Contact Form */}
              <motion.div
                className="bg-gray-50 rounded-2xl p-8 shadow-lg"
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                whileHover={{ 
                  scale: 1.02, 
                  y: -5,
                  boxShadow: "0 20px 40px -12px rgba(0, 0, 0, 0.15)"
                }}
              >
                <h3 className="text-2xl font-bold text-gray-800 mb-6">Send us a message</h3>
                
                <ContactForm />
              </motion.div>

              {/* Contact Information */}
              <motion.div
                className="space-y-8"
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.2 }}
              >
                
                {/* Contact Cards */}
                <motion.div 
                  className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-8 shadow-lg"
                  whileHover={{ 
                    scale: 1.03, 
                    y: -5,
                    boxShadow: "0 20px 40px -12px rgba(34, 197, 94, 0.2)"
                  }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                >
                  <h4 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
                    <motion.span 
                      className="text-2xl mr-3"
                      whileHover={{ 
                        scale: 1.3, 
                        rotate: [0, 10, -10, 0],
                        transition: { duration: 0.6 }
                      }}
                    >
                      📞
                    </motion.span>
                    Contact Information
                  </h4>
                  
                  <div className="space-y-4">
                    <motion.div
                      className="flex items-center space-x-3"
                      whileHover={{ x: 5, backgroundColor: "rgba(255, 255, 255, 0.5)" }}
                      transition={{ duration: 0.2 }}
                      style={{ borderRadius: "8px", padding: "8px" }}
                    >
                      <span className="text-xl">📧</span>
                      <div>
                        <p className="font-medium text-gray-800">Email</p>
                        <p className="text-gray-600">contact@foodconnect.org</p>
                      </div>
                    </motion.div>
                    
                    <motion.div
                      className="flex items-center space-x-3"
                      whileHover={{ x: 5, backgroundColor: "rgba(255, 255, 255, 0.5)" }}
                      transition={{ duration: 0.2 }}
                      style={{ borderRadius: "8px", padding: "8px" }}
                    >
                      <span className="text-xl">📱</span>
                      <div>
                        <p className="font-medium text-gray-800">Phone</p>
                        <p className="text-gray-600">+91 98765 43210</p>
                      </div>
                    </motion.div>
                    
                    <motion.div
                      className="flex items-center space-x-3"
                      whileHover={{ x: 5, backgroundColor: "rgba(255, 255, 255, 0.5)" }}
                      transition={{ duration: 0.2 }}
                      style={{ borderRadius: "8px", padding: "8px" }}
                    >
                      <span className="text-xl">📍</span>
                      <div>
                        <p className="font-medium text-gray-800">Address</p>
                        <p className="text-gray-600">123 Food Street, Mumbai, India</p>
                      </div>
                    </motion.div>
                  </div>
                </motion.div>

                {/* Quick Stats */}
                <motion.div 
                  className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-8 shadow-lg"
                  whileHover={{ 
                    scale: 1.03, 
                    y: -5,
                    boxShadow: "0 20px 40px -12px rgba(59, 130, 246, 0.2)"
                  }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                >
                  <h4 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
                    <motion.span 
                      className="text-2xl mr-3"
                      whileHover={{ 
                        scale: 1.3, 
                        rotate: [0, 360],
                        transition: { duration: 0.8 }
                      }}
                    >
                      ⚡
                    </motion.span>
                    Quick Response
                  </h4>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <motion.div 
                      className="text-center"
                      whileHover={{ 
                        scale: 1.1,
                        backgroundColor: "rgba(255, 255, 255, 0.3)"
                      }}
                      transition={{ duration: 0.2 }}
                      style={{ borderRadius: "12px", padding: "12px" }}
                    >
                      <div className="text-2xl font-bold text-blue-600">24h</div>
                      <div className="text-sm text-gray-600">Response Time</div>
                    </motion.div>
                    <motion.div 
                      className="text-center"
                      whileHover={{ 
                        scale: 1.1,
                        backgroundColor: "rgba(255, 255, 255, 0.3)"
                      }}
                      transition={{ duration: 0.2 }}
                      style={{ borderRadius: "12px", padding: "12px" }}
                    >
                      <div className="text-2xl font-bold text-green-600">99%</div>
                      <div className="text-sm text-gray-600">Satisfaction Rate</div>
                    </motion.div>
                  </div>
                </motion.div>

                {/* FAQ Teaser */}
                <motion.div 
                  className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-8 shadow-lg"
                  whileHover={{ 
                    scale: 1.03, 
                    y: -5,
                    boxShadow: "0 20px 40px -12px rgba(168, 85, 247, 0.2)"
                  }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                >
                  <h4 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                    <motion.span 
                      className="text-2xl mr-3"
                      whileHover={{ 
                        scale: 1.3, 
                        rotate: [0, -15, 15, 0],
                        transition: { duration: 0.5 }
                      }}
                    >
                      ❓
                    </motion.span>
                    Common Questions
                  </h4>
                  
                  <ul className="space-y-2 text-gray-600 mb-4">
                    <motion.li whileHover={{ x: 5, color: "#6b7280" }} transition={{ duration: 0.2 }}>• How do I register as a donor?</motion.li>
                    <motion.li whileHover={{ x: 5, color: "#6b7280" }} transition={{ duration: 0.2 }}>• What types of food can I donate?</motion.li>
                    <motion.li whileHover={{ x: 5, color: "#6b7280" }} transition={{ duration: 0.2 }}>• How do you ensure food safety?</motion.li>
                    <motion.li whileHover={{ x: 5, color: "#6b7280" }} transition={{ duration: 0.2 }}>• Is there a minimum donation amount?</motion.li>
                  </ul>
                  
                  <motion.button
                    className="text-purple-600 font-medium hover:text-purple-700 transition-colors duration-200"
                    whileHover={{ x: 5 }}
                  >
                    View all FAQs →
                  </motion.button>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default LandingPage;