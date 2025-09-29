import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import StatsSection from './StatsSection';
import BadgeDisplay from './BadgeDisplay';
import Leaderboard from './Leaderboard';
import DonationsList from './DonationsList';

const ProgressiveDonorDashboard = () => {
  console.log('ProgressiveDonorDashboard rendering...');
  
  const { user } = useAuth();
  console.log('Current user from AuthContext:', user);
  
  // Simple state without API calls for now
  const [loading, setLoading] = useState(false);
  
  // Mock stats data to test StatsSection component
  const mockStats = {
    thisMonth: {
      donations: 5,
      meals: 125,
      kgDonated: 35,
      estimatedValue: 150
    },
    allTime: {
      donations: 15,
      meals: 375,
      kgDonated: 105,
      estimatedValue: 450,
      ngoPartners: 3,
      citiesHelped: 1
    },
    currentRank: 25,
    cityRank: 12
  };

  // Mock badges data to test BadgeDisplay component
  const mockBadges = [
    { id: 1, name: "First Donation", description: "Made your first donation", earned: true, earnedDate: "2025-01-20" },
    { id: 2, name: "Generous Heart", description: "Donated 100+ meals", earned: true, earnedDate: "2025-03-15" },
    { id: 3, name: "Community Hero", description: "Donated 500+ meals", earned: true, earnedDate: "2025-07-22" },
    { id: 4, name: "Sustainability Champion", description: "Prevented 100kg+ food waste", earned: true, earnedDate: "2025-08-10" },
    { id: 5, name: "Golden Donor", description: "Donate 1000+ meals", earned: false, progress: 75 },
    { id: 6, name: "City Leader", description: "Top 10 donor in your city", earned: false, progress: 20 }
  ];

  // Mock leaderboard data to test Leaderboard component
  const mockCityLeaderboard = [
    { rank: 1, name: "Sarah Johnson", meals: 890, city: "Downtown", isCurrentUser: false },
    { rank: 2, name: "Mike Chen", meals: 750, city: "Downtown", isCurrentUser: false },
    { rank: 3, name: "Emily Davis", meals: 620, city: "Downtown", isCurrentUser: false },
    { rank: 4, name: "You", meals: 375, city: "Downtown", isCurrentUser: true },
    { rank: 5, name: "Alex Rodriguez", meals: 340, city: "Downtown", isCurrentUser: false }
  ];

  const mockGlobalLeaderboard = [
    { rank: 1, name: "Sarah Johnson", meals: 890, city: "Downtown" },
    { rank: 2, name: "Mike Chen", meals: 750, city: "Midtown" },
    { rank: 3, name: "Emily Davis", meals: 620, city: "Uptown" },
    { rank: 4, name: "Alex Rodriguez", meals: 340, city: "Downtown" },
    { rank: 5, name: "Jessica Lee", meals: 285, city: "Suburbs" }
  ];

  // Mock donations data to test DonationsList component
  const mockDonations = [
    {
      id: 1,
      foodType: "Cooked Meals",
      quantity: "50 servings",
      expiryDateTime: "2025-09-15 18:00",
      location: "123 Main Street, Downtown",
      status: "Completed",
      createdAt: "2025-09-15 14:30",
      ngoAssigned: "City Food Bank",
      estimatedMeals: 50,
      notes: "Vegetarian pasta and salad"
    },
    {
      id: 2,
      foodType: "Fresh Produce",
      quantity: "30 kg",
      expiryDateTime: "2025-09-22 12:00",
      location: "456 Oak Avenue, Midtown",
      status: "Active",
      createdAt: "2025-09-18 09:15",
      ngoAssigned: "Community Kitchen",
      estimatedMeals: 75,
      notes: "Organic vegetables and fruits"
    },
    {
      id: 3,
      foodType: "Packaged Foods",
      quantity: "20 packages",
      expiryDateTime: "2025-10-15 23:59",
      location: "789 Pine Street, Uptown",
      status: "Pending",
      createdAt: "2025-09-20 16:45",
      ngoAssigned: null,
      estimatedMeals: 40,
      notes: "Canned goods and dry foods"
    }
  ];

  // Mock handler functions for DonationsList
  const handleEditDonation = (donation) => {
    console.log('Edit donation:', donation);
    alert(`Edit donation: ${donation.foodType}`);
  };

  const handleCancelDonation = (donationId) => {
    console.log('Cancel donation:', donationId);
    alert(`Cancel donation ID: ${donationId}`);
  };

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

        {/* Progress Status */}
        <motion.div 
          className="bg-white rounded-2xl shadow-lg p-6 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            🧪 Testing Progress - Step 4: All Components + DonationsList
          </h2>
          <p className="text-gray-600 text-sm">
            Adding components one by one to isolate the issue. Currently testing: All four main components with mock data.
          </p>
        </motion.div>

        {/* Test StatsSection */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <StatsSection stats={mockStats} />
        </motion.div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
          
          {/* Left Column - Donations List */}
          <motion.div 
            className="lg:col-span-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <DonationsList 
              donations={mockDonations}
              onEdit={handleEditDonation}
              onCancel={handleCancelDonation}
            />
          </motion.div>

          {/* Right Column - Badges and Leaderboard */}
          <motion.div 
            className="space-y-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <BadgeDisplay badges={mockBadges} />
            
            <Leaderboard 
              cityLeaderboard={mockCityLeaderboard} 
              globalLeaderboard={mockGlobalLeaderboard} 
            />
          </motion.div>
          
        </div>

        {/* Success Message */}
        <motion.div 
          className="bg-green-50 border border-green-200 rounded-lg p-4 mt-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
        >
          <p className="text-green-800 text-sm">
            ✅ If you can see stats, donations list, badges, and leaderboard above, then all four main components are working!
            Next step will be testing with real API calls.
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default ProgressiveDonorDashboard;