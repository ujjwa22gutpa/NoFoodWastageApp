import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';

const MinimalDonorDashboard = () => {
  console.log('MinimalDonorDashboard rendering...');
  
  const { user } = useAuth();
  console.log('Current user from AuthContext:', user);
  
  // Simple state without API calls
  const [loading, setLoading] = useState(false);
  
  // Use mock data for testing
  const donorData = user ? {
    name: user.name || user.email?.split('@')[0] || "User",
    email: user.email || "test@example.com"
  } : { name: "Test User", email: "test@example.com" };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div 
          className="text-center mb-12"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
            Welcome back, {donorData.name}! 👋
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Your food donations are making a real difference in the community.
          </p>
        </motion.div>

        {/* Test Section */}
        <motion.div 
          className="bg-white rounded-2xl shadow-lg p-8 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            Dashboard Status Check
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <span className="text-green-500">✅</span>
                <span>React component loaded</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-green-500">✅</span>
                <span>Authentication context working</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-green-500">✅</span>
                <span>Framer Motion animations</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-green-500">✅</span>
                <span>Tailwind CSS styling</span>
              </div>
            </div>
            
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-semibold text-blue-800 mb-2">User Info</h3>
              <p className="text-blue-600 text-sm">
                Email: {donorData.email}<br />
                Name: {donorData.name}
              </p>
            </div>
          </div>
          
          <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
            <p className="text-yellow-800 text-sm">
              📝 This is a minimal version of the dashboard to test basic functionality.
              If you see this, the routing and basic React setup is working correctly.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default MinimalDonorDashboard;