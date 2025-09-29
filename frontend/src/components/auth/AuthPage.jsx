import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

/**
 * AuthPage Component
 * 
 * Role-based authentication page supporting both login and signup flows.
 * Features:
 * - Role-aware UI (Donor/NGO specific messaging)
 * - Toggle between Login and Signup modes
 * - Form validation with real-time feedback
 * - Smooth animations and transitions
 * - Responsive design matching platform theme
 */

const AuthPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const urlRole = searchParams.get('role') || 'donor'; // Role from URL
  
  // Independent role state for switcher
  const [selectedRole, setSelectedRole] = useState(urlRole);
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    name: '',
    organization: ''
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  // Role-specific content
  const roleContent = {
    donor: {
      title: 'Donor',
      subtitle: 'Share surplus food and make a difference',
      icon: '🤝',
      color: 'green',
      gradient: 'from-green-500 to-emerald-500',
      loginText: 'Welcome back, food hero!',
      signupText: 'Join our community of generous donors',
      submitText: 'Start Donating'
    },
    ngo: {
      title: 'NGO',
      subtitle: 'Connect with food donors in your area',
      icon: '🏢',
      color: 'blue',
      gradient: 'from-blue-500 to-indigo-500',
      loginText: 'Welcome back to your NGO portal!',
      signupText: 'Register your organization with us',
      submitText: 'Start Helping'
    }
  };

  const currentRole = roleContent[selectedRole] || roleContent.donor;

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.5,
        ease: "easeOut",
        staggerChildren: 0.1
      }
    },
    exit: {
      opacity: 0,
      scale: 0.95,
      transition: { duration: 0.3 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4 }
    }
  };

  const formVariants = {
    hidden: { opacity: 0, x: isLogin ? -20 : 20 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.4 }
    },
    exit: {
      opacity: 0,
      x: isLogin ? 20 : -20,
      transition: { duration: 0.3 }
    }
  };

  // Form validation
  const validateField = (name, value) => {
    const newErrors = { ...errors };

    switch (name) {
      case 'email':
        if (!value) {
          newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(value)) {
          newErrors.email = 'Please enter a valid email';
        } else {
          delete newErrors.email;
        }
        break;
      case 'password':
        if (!value) {
          newErrors.password = 'Password is required';
        } else if (value.length < 6) {
          newErrors.password = 'Password must be at least 6 characters';
        } else {
          delete newErrors.password;
        }
        break;
      case 'confirmPassword':
        if (!isLogin && value !== formData.password) {
          newErrors.confirmPassword = 'Passwords do not match';
        } else {
          delete newErrors.confirmPassword;
        }
        break;
      case 'name':
        if (!isLogin && !value) {
          newErrors.name = 'Name is required';
        } else {
          delete newErrors.name;
        }
        break;
      case 'organization':
        if (!isLogin && selectedRole === 'ngo' && !value) {
          newErrors.organization = 'Organization name is required';
        } else {
          delete newErrors.organization;
        }
        break;
      default:
        break;
    }

    setErrors(newErrors);
  };

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    if (touched[name]) {
      validateField(name, value);
    }
  };

  // Handle field blur
  const handleFieldBlur = (e) => {
    const { name, value } = e.target;
    setTouched(prev => ({
      ...prev,
      [name]: true
    }));
    validateField(name, value);
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    // Validate all fields
    Object.keys(formData).forEach(key => {
      validateField(key, formData[key]);
    });

    // Check if form is valid
    const isValid = Object.keys(errors).length === 0;
    
    if (isValid) {
      try {
        let result;
        
        if (isLogin) {
          // Use AuthContext login function
          result = await login(formData.email, formData.password, selectedRole);
        } else {
          // Use AuthContext register function
          const userData = {
            name: formData.name,
            email: formData.email,
            password: formData.password,
            role: selectedRole,
            organizationName: formData.organization // Map organization to organizationName for backend
          };
          result = await register(userData);
        }
        
        if (result.success) {
          // Navigate to appropriate dashboard based on role
          if (selectedRole === 'donor') {
            navigate('/donor-dashboard');
          } else {
            navigate('/ngo-dashboard');
          }
        } else {
          alert(result.error || 'Authentication failed. Please try again.');
        }
      } catch (error) {
        console.error('Auth error:', error);
        alert('Authentication failed. Please try again.');
      }
    }

    setIsLoading(false);
  };

  // Toggle between login and signup
  const toggleMode = () => {
    setIsLogin(!isLogin);
    setErrors({});
    setTouched({});
    setFormData({
      email: '',
      password: '',
      confirmPassword: '',
      name: '',
      organization: ''
    });
  };

  // Handle role switching
  const handleRoleSwitch = (newRole) => {
    setSelectedRole(newRole);
    setFormData({
      email: '',
      password: '',
      confirmPassword: '',
      name: '',
      organization: ''
    });
    setErrors({});
    setTouched({});
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 flex items-center justify-center px-4 py-12">
      
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-20 left-10 w-32 h-32 bg-gradient-to-br from-green-200 to-emerald-200 rounded-full blur-xl opacity-20"
          animate={{
            x: [0, 30, 0],
            y: [0, -20, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div
          className="absolute bottom-20 right-10 w-24 h-24 bg-gradient-to-br from-blue-200 to-indigo-200 rounded-full blur-xl opacity-20"
          animate={{
            x: [0, -20, 0],
            y: [0, 15, 0],
            scale: [1, 0.9, 1]
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2
          }}
        />
      </div>

      <motion.div
        className="w-full max-w-md relative z-10"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
      >
        
        {/* Header */}
        <motion.div className="text-center mb-8" variants={itemVariants}>
          <motion.div 
            className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-full shadow-lg mb-4"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            <span className="text-3xl">{currentRole.icon}</span>
          </motion.div>
          
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            {currentRole.title} {isLogin ? 'Login' : 'Sign Up'}
          </h1>
          
          <p className="text-gray-600">
            {isLogin ? currentRole.loginText : currentRole.signupText}
          </p>
        </motion.div>

        {/* Role Switcher */}
        <motion.div className="flex justify-center mb-6" variants={itemVariants}>
          <div className="bg-white rounded-xl p-1 shadow-lg border border-gray-100">
            <div className="flex">
              <button
                onClick={() => handleRoleSwitch('donor')}
                className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  selectedRole === 'donor'
                    ? 'bg-green-500 text-white shadow-md'
                    : 'text-gray-600 hover:text-green-600 hover:bg-green-50'
                }`}
              >
                <span className="mr-2">🤲</span>
                Donor
              </button>
              <button
                onClick={() => handleRoleSwitch('ngo')}
                className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  selectedRole === 'ngo'
                    ? 'bg-blue-500 text-white shadow-md'
                    : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'
                }`}
              >
                <span className="mr-2">🏢</span>
                NGO
              </button>
            </div>
          </div>
        </motion.div>

        {/* Form Container */}
        <motion.div
          className="bg-white rounded-2xl shadow-xl p-8"
          variants={itemVariants}
        >
          
          {/* Mode Toggle */}
          <div className="flex mb-6">
            <button
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-2 px-4 text-sm font-medium rounded-l-lg transition-colors duration-200 ${
                isLogin
                  ? `bg-gradient-to-r ${currentRole.gradient} text-white`
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Login
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-2 px-4 text-sm font-medium rounded-r-lg transition-colors duration-200 ${
                !isLogin
                  ? `bg-gradient-to-r ${currentRole.gradient} text-white`
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* Form */}
          <AnimatePresence mode="wait">
            <motion.form
              key={isLogin ? 'login' : 'signup'}
              onSubmit={handleSubmit}
              className="space-y-4"
              variants={formVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              
              {/* Name Field (Signup only) */}
              {!isLogin && (
                <motion.div variants={itemVariants}>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {selectedRole === 'ngo' ? 'Contact Person Name' : 'Full Name'} *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    onBlur={handleFieldBlur}
                    className={`w-full px-4 py-3 border-2 rounded-xl bg-gray-50 focus:bg-white focus:outline-none transition-all duration-200 ${
                      errors.name ? 'border-red-300 focus:border-red-400' : 'border-gray-200 focus:border-' + currentRole.color + '-400'
                    }`}
                    placeholder="Enter your full name"
                  />
                  {errors.name && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-red-500 text-sm mt-1"
                    >
                      {errors.name}
                    </motion.p>
                  )}
                </motion.div>
              )}

              {/* Organization Field (NGO Signup only) */}
              {!isLogin && selectedRole === 'ngo' && (
                <motion.div variants={itemVariants}>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Organization Name *
                  </label>
                  <input
                    type="text"
                    name="organization"
                    value={formData.organization}
                    onChange={handleInputChange}
                    onBlur={handleFieldBlur}
                    className={`w-full px-4 py-3 border-2 rounded-xl bg-gray-50 focus:bg-white focus:outline-none transition-all duration-200 ${
                      errors.organization ? 'border-red-300 focus:border-red-400' : 'border-gray-200 focus:border-' + currentRole.color + '-400'
                    }`}
                    placeholder="Enter your organization name"
                  />
                  {errors.organization && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-red-500 text-sm mt-1"
                    >
                      {errors.organization}
                    </motion.p>
                  )}
                </motion.div>
              )}

              {/* Email Field */}
              <motion.div variants={itemVariants}>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  onBlur={handleFieldBlur}
                  className={`w-full px-4 py-3 border-2 rounded-xl bg-gray-50 focus:bg-white focus:outline-none transition-all duration-200 ${
                    errors.email ? 'border-red-300 focus:border-red-400' : 'border-gray-200 focus:border-' + currentRole.color + '-400'
                  }`}
                  placeholder="Enter your email"
                />
                {errors.email && (
                  <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-red-500 text-sm mt-1"
                  >
                    {errors.email}
                  </motion.p>
                )}
              </motion.div>

              {/* Password Field */}
              <motion.div variants={itemVariants}>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password *
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  onBlur={handleFieldBlur}
                  className={`w-full px-4 py-3 border-2 rounded-xl bg-gray-50 focus:bg-white focus:outline-none transition-all duration-200 ${
                    errors.password ? 'border-red-300 focus:border-red-400' : 'border-gray-200 focus:border-' + currentRole.color + '-400'
                  }`}
                  placeholder="Enter your password"
                />
                {errors.password && (
                  <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-red-500 text-sm mt-1"
                  >
                    {errors.password}
                  </motion.p>
                )}
              </motion.div>

              {/* Confirm Password Field (Signup only) */}
              {!isLogin && (
                <motion.div variants={itemVariants}>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Confirm Password *
                  </label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    onBlur={handleFieldBlur}
                    className={`w-full px-4 py-3 border-2 rounded-xl bg-gray-50 focus:bg-white focus:outline-none transition-all duration-200 ${
                      errors.confirmPassword ? 'border-red-300 focus:border-red-400' : 'border-gray-200 focus:border-' + currentRole.color + '-400'
                    }`}
                    placeholder="Confirm your password"
                  />
                  {errors.confirmPassword && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-red-500 text-sm mt-1"
                    >
                      {errors.confirmPassword}
                    </motion.p>
                  )}
                </motion.div>
              )}

              {/* Submit Button */}
              <motion.button
                type="submit"
                disabled={isLoading}
                className={`w-full bg-gradient-to-r ${currentRole.gradient} text-white py-3 px-6 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200`}
                whileHover={!isLoading ? { scale: 1.02, y: -2 } : {}}
                whileTap={!isLoading ? { scale: 0.98 } : {}}
                variants={itemVariants}
              >
                {isLoading ? (
                  <div className="flex items-center justify-center space-x-2">
                    <motion.div
                      className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    />
                    <span>Processing...</span>
                  </div>
                ) : (
                  <span>{isLogin ? 'Sign In' : currentRole.submitText || 'Create Account'}</span>
                )}
              </motion.button>

              {/* Additional Options */}
              {isLogin && (
                <motion.div className="text-center" variants={itemVariants}>
                  <button
                    type="button"
                    className="text-sm text-gray-600 hover:text-gray-800 transition-colors duration-200"
                    onClick={() => navigate('/forgot-password')}
                  >
                    Forgot your password?
                  </button>
                </motion.div>
              )}
            </motion.form>
          </AnimatePresence>
        </motion.div>

        {/* Back to Landing */}
        <motion.div className="text-center mt-6" variants={itemVariants}>
          <button
            onClick={() => navigate('/')}
            className="text-sm text-gray-600 hover:text-gray-800 transition-colors duration-200"
          >
            ← Back to Home
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default AuthPage;