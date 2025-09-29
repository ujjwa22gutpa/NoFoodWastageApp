import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import StatsSection from './StatsSection';
import DonationsList from './DonationsList';
import BadgeDisplay from './BadgeDisplay';
import Leaderboard from './Leaderboard';
import EditDonationModal from './EditDonationModal';
import LogoutButton from '../common/LogoutButton';
import { useAuth } from '../../contexts/AuthContext';
import { donorAPI, leaderboardAPI } from '../../services/api';

/**
 * DonorDashboard Component
 * 
 * Main dashboard for donors to:
 * - Track their donation history and impact
 * - Manage active donations (edit/cancel)
 * - View achievement badges and progress
 * - See community leaderboard and rankings
 * - Monitor monthly and overall statistics
 */
const DonorDashboard = () => {
  console.log('DonorDashboard component rendering...');
  
  // Simple early return test
  if (!React) {
    console.error('React not available');
    return <div>Loading...</div>;
  }
  
  const { user } = useAuth();
  const location = useLocation();
  console.log('Current user from AuthContext:', user);
  
  // State management
  const [donations, setDonations] = useState([]);
  const [stats, setStats] = useState(null);
  const [badges, setBadges] = useState([]);
  const [cityLeaderboard, setCityLeaderboard] = useState([]);
  const [globalLeaderboard, setGlobalLeaderboard] = useState([]);
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  
  // Early return with simple fallback if there are issues
  try {
  
  // Use authenticated user data
  const donorData = {
    name: user?.name || user?.email?.split('@')[0] || "User",
    email: user?.email || "user@example.com",
    joinDate: user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "Recently",
    location: user?.location || "Not specified"
  };
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  
  // Loading states
  const [loading, setLoading] = useState({
    stats: true,
    badges: true,
    donations: true,
    cityLeaderboard: true,
    globalLeaderboard: true
  });
  
  // Error states
  const [errors, setErrors] = useState({
    stats: null,
    badges: null,
    donations: null,
    cityLeaderboard: null,
    globalLeaderboard: null
  });

  // Fetch all dashboard data
  useEffect(() => {
    const fetchDashboardData = async () => {
      console.log('Starting to fetch dashboard data...');
      try {
        // Fetch stats from donor profile endpoint
        try {
          console.log('🔍 Fetching stats from donor profile API...');
          const profileData = await donorAPI.getProfile();
          console.log('📊 Raw profile API response:', JSON.stringify(profileData, null, 2));
          // Extract stats from profile response
          const extractedStats = profileData.data?.stats || profileData.stats || profileData.data || {};
          setStats(extractedStats);
          setLoading(prev => ({ ...prev, stats: false }));
          setErrors(prev => ({ ...prev, stats: null }));
        } catch (error) {
          console.error('Error fetching stats:', error);
          setErrors(prev => ({ ...prev, stats: error.message }));
          setLoading(prev => ({ ...prev, stats: false }));
          setStats({
            thisMonth: { donations: 0, meals: 0, kgDonated: 0, estimatedValue: 0 },
            allTime: { donations: 0, meals: 0, kgDonated: 0, estimatedValue: 0, ngoPartners: 0, citiesHelped: 0 }
          });
        }

        // Fetch badges with better error handling
        try {
          console.log('Fetching badges...');
          const badgesData = await donorAPI.getBadges();
          console.log('Badges data received:', badgesData);
          setBadges(badgesData.data || badgesData || []);
          setLoading(prev => ({ ...prev, badges: false }));
          setErrors(prev => ({ ...prev, badges: null }));
        } catch (error) {
          console.error('Error fetching badges:', error);
          setErrors(prev => ({ ...prev, badges: error.message }));
          setLoading(prev => ({ ...prev, badges: false }));
          // Use fallback empty array for badges
          setBadges([]);
        }

        // Fetch donations with better error handling
        try {
          console.log('Fetching donations...');
          const donationsData = await donorAPI.getDonations(1, 20);
          console.log('Donations data received:', donationsData);
          setDonations(donationsData.data?.donations || donationsData.donations || donationsData.data || []);
          
          // Log donation details for debugging
          const donations = donationsData.data?.donations || donationsData.donations || donationsData.data || [];
          console.log('📋 Total donations:', donations.length);
          console.log('✏️ Editable donations:', donations.filter(d => ['Pending', 'Accepted'].includes(d.status)).length);
          donations.forEach((donation, index) => {
            console.log(`Donation ${index + 1}:`, {
              id: donation._id,
              status: donation.status,
              foodType: donation.foodType,
              canEdit: ['Pending', 'Accepted'].includes(donation.status)
            });
          });
          
          setLoading(prev => ({ ...prev, donations: false }));
          setErrors(prev => ({ ...prev, donations: null }));
        } catch (error) {
          console.error('Error fetching donations:', error);
          setErrors(prev => ({ ...prev, donations: error.message }));
          setLoading(prev => ({ ...prev, donations: false }));
          // Use fallback empty array for donations
          setDonations([]);
        }

        // Fetch leaderboard with better error handling
        try {
          console.log('Fetching leaderboard...');
          const leaderboardData = await leaderboardAPI.getLeaderboard();
          console.log('Leaderboard data received:', leaderboardData);
          const leaderboard = leaderboardData.data?.leaderboard || leaderboardData.leaderboard || leaderboardData.data || [];
          setCityLeaderboard(leaderboard);
          setGlobalLeaderboard(leaderboard); // Use same data for both for now
          setLoading(prev => ({ 
            ...prev, 
            cityLeaderboard: false,
            globalLeaderboard: false 
          }));
          setErrors(prev => ({ 
            ...prev, 
            cityLeaderboard: null,
            globalLeaderboard: null 
          }));
        } catch (error) {
          console.error('Error fetching leaderboard:', error);
          setErrors(prev => ({ 
            ...prev, 
            cityLeaderboard: error.message,
            globalLeaderboard: error.message 
          }));
          setLoading(prev => ({ 
            ...prev, 
            cityLeaderboard: false,
            globalLeaderboard: false 
          }));
          // Use fallback empty arrays for leaderboards
          setCityLeaderboard([]);
          setGlobalLeaderboard([]);
        }

      } catch (error) {
        console.error('Error in fetchDashboardData:', error);
      }
      
      console.log('Dashboard data fetching completed');
    };

    // Only fetch data if user is available
    if (user) {
      fetchDashboardData();
    } else {
      console.log('No user available, skipping API calls');
      // Set loading to false for all when no user
      setLoading({
        stats: false,
        badges: false,
        donations: false,
        cityLeaderboard: false,
        globalLeaderboard: false
      });
    }
  }, [user]); // Add user as dependency

  // Refresh data when navigating to dashboard (e.g., after creating a donation)
  useEffect(() => {
    if (location.pathname === '/donor-dashboard' && user) {
      console.log('Dashboard navigated to, refreshing all data...');
      const refreshData = async () => {
        try {
          // Refresh stats
          console.log('🔄 Refreshing stats after navigation...');
          const profileData = await donorAPI.getProfile();
          console.log('📊 Refreshed profile data:', JSON.stringify(profileData, null, 2));
          const extractedStats = profileData.data?.stats || profileData.stats || profileData.data || {};
          setStats(extractedStats);
          
          // Also refresh donations list to ensure consistency
          console.log('🔄 Refreshing donations list after navigation...');
          const donationsData = await donorAPI.getDonations(1, 20);
          console.log('📋 Refreshed donations data:', donationsData);
          setDonations(donationsData.data?.donations || donationsData.donations || donationsData.data || []);
        } catch (error) {
          console.error('Error refreshing data after navigation:', error);
        }
      };
      refreshData();
    }
  }, [location.pathname, user]);

  // Handle donation editing
  const handleEditDonation = (donation) => {
    console.log('🖊️ Edit button clicked for donation:', donation);
    setSelectedDonation(donation);
    setIsEditModalOpen(true);
  };

  // Handle donation update
  const handleUpdateDonation = async (updatedDonation) => {
    console.log('🎯 handleUpdateDonation called with:', updatedDonation);
    console.log('🎯 Type of updatedDonation:', typeof updatedDonation);
    console.log('🎯 handleUpdateDonation function started executing...');
    
    // Set loading states while refetching
    console.log('🔄 Setting loading states...');
    setLoading({
      stats: true,
      donations: true,
      badges: true,
      cityLeaderboard: false,
      globalLeaderboard: false
    });
    
    // Refetch all data to ensure everything is up-to-date
    try {
      console.log('🔄 Refetching all dashboard data...');
      
      // Refetch donations
      const donationsData = await donorAPI.getDonations(1, 20);
      setDonations(donationsData.data?.donations || donationsData.donations || donationsData.data || []);
      setLoading(prev => ({ ...prev, donations: false }));
      console.log('✅ Donations refetched');
      
      // Refetch stats
      const profileData = await donorAPI.getProfile();
      console.log('📊 Refreshed profile data after edit:', JSON.stringify(profileData, null, 2));
      const extractedStats = profileData.data?.stats || profileData.stats || profileData.data || {};
      setStats(extractedStats);
      setLoading(prev => ({ ...prev, stats: false }));
      console.log('✅ Stats refetched');
      
      // Refetch badges
      try {
        const badgesData = await donorAPI.getBadges();
        setBadges(badgesData.data?.badges || badgesData.badges || badgesData.data || []);
        setLoading(prev => ({ ...prev, badges: false }));
        console.log('✅ Badges refetched');
      } catch (badgeError) {
        console.error('Error refetching badges:', badgeError);
        setLoading(prev => ({ ...prev, badges: false }));
        // Don't fail the whole update for badges
      }
      
      // Close modal and clear selection after all data is refreshed
      console.log('🔒 Closing modal and clearing selection after data refresh');
      setIsEditModalOpen(false);
      setSelectedDonation(null);
      
      // Show success message
      alert('Donation updated successfully!');
      
    } catch (error) {
      console.error('Error refetching data after update:', error);
      // Reset loading states
      setLoading({
        stats: false,
        donations: false,
        badges: false,
        cityLeaderboard: false,
        globalLeaderboard: false
      });
      // Close modal even if refresh failed since the update itself worked
      setIsEditModalOpen(false);
      setSelectedDonation(null);
      // Show success message since the update itself worked
      alert('Donation updated successfully! Please refresh the page to see latest data.');
    }
  };

  // Handle donation cancellation
  const handleCancelDonation = async (donationId) => {
    if (window.confirm('Are you sure you want to cancel this donation?')) {
      try {
        // Call API to cancel donation
        await donorAPI.cancelDonation(donationId);
        // Refetch dashboard data to update stats and donation list
        setLoading({ stats: true, donations: true, badges: true, cityLeaderboard: false, globalLeaderboard: false });
        const [profileData, donationsData, badgesData] = await Promise.all([
          donorAPI.getProfile(),
          donorAPI.getDonations(1, 20),
          donorAPI.getBadges()
        ]);
        // Extract stats from profile response
        setStats(profileData.data?.stats || profileData.stats || profileData.data || {});
        setDonations(donationsData.data?.donations || donationsData.donations || donationsData.data || []);
        setBadges(badgesData.data || badgesData || []);
        setLoading(prev => ({ ...prev, stats: false, donations: false, badges: false }));
        alert('Donation has been cancelled and dashboard updated.');
      } catch (error) {
        alert('Error cancelling donation: ' + (error?.message || error));
        setLoading(prev => ({ ...prev, stats: false, donations: false, badges: false }));
      }
    }
  };

  // Close modal
  const handleCloseModal = () => {
    setIsEditModalOpen(false);
    setSelectedDonation(null);
  };

  // Page animations
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.3,
        staggerChildren: 0.1
      }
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      <div className="container mx-auto px-4 py-8">
        
        {/* Header */}
        <motion.div
          className="mb-8"
          variants={itemVariants}
          initial="hidden"
          animate="visible"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-800 mb-2 flex items-center">
                <span className="text-5xl mr-3">🤝</span>
                Welcome back, {donorData.name}!
              </h1>
              <p className="text-gray-600 text-lg">
                Your generosity is making a real difference in the community
              </p>
            </div>
            <div className="mt-4 md:mt-0 flex items-center space-x-4">
              <motion.button
                className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:from-green-600 hover:to-emerald-600 transition-all duration-200"
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => window.location.href = '/donor-form'}
              >
                + New Donation
              </motion.button>
              <LogoutButton size="xl" forceVisible={true} />
            </div>
          </div>
        </motion.div>

        {/* Main Dashboard Content */}
        <motion.div
          className="space-y-8"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          
          {/* Stats Section */}
          <motion.div variants={itemVariants}>
            {loading.stats ? (
              <div className="bg-white rounded-2xl shadow-lg p-8 animate-pulse">
                <div className="flex items-center justify-center h-40">
                  <div className="text-gray-400 text-lg">Loading your stats...</div>
                </div>
              </div>
            ) : errors.stats ? (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-8">
                <div className="text-red-600 text-center">
                  <div className="text-2xl mb-2">⚠️</div>
                  <div>Error loading stats: {errors.stats}</div>
                </div>
              </div>
            ) : stats ? (
              <StatsSection stats={stats} />
            ) : (
              <div className="bg-white rounded-2xl shadow-lg p-8">
                <div className="text-gray-400 text-center">No stats available</div>
              </div>
            )}
          </motion.div>

          {/* Two Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Column - Donations List */}
            <motion.div className="lg:col-span-2" variants={itemVariants}>
              {loading.donations ? (
                <div className="bg-white rounded-2xl shadow-lg p-8 animate-pulse">
                  <div className="flex items-center justify-center h-40">
                    <div className="text-gray-400 text-lg">Loading your donations...</div>
                  </div>
                </div>
              ) : errors.donations ? (
                <div className="bg-red-50 border border-red-200 rounded-2xl p-8">
                  <div className="text-red-600 text-center">
                    <div className="text-2xl mb-2">⚠️</div>
                    <div>Error loading donations: {errors.donations}</div>
                  </div>
                </div>
              ) : (
                <DonationsList 
                  donations={donations}
                  onEdit={handleEditDonation}
                  onCancel={handleCancelDonation}
                />
              )}
            </motion.div>

            {/* Right Column - Badges and Leaderboard */}
            <motion.div className="space-y-6" variants={itemVariants}>
              
              {/* Badge Display */}
              {loading.badges ? (
                <div className="bg-white rounded-2xl shadow-lg p-6 animate-pulse">
                  <div className="flex items-center justify-center h-32">
                    <div className="text-gray-400">Loading badges...</div>
                  </div>
                </div>
              ) : errors.badges ? (
                <div className="bg-red-50 border border-red-200 rounded-2xl p-6">
                  <div className="text-red-600 text-center">
                    <div className="text-xl mb-1">⚠️</div>
                    <div className="text-sm">Error loading badges</div>
                  </div>
                </div>
              ) : (
                <BadgeDisplay badges={badges} />
              )}
              
              {/* Leaderboard */}
              {loading.cityLeaderboard || loading.globalLeaderboard ? (
                <div className="bg-white rounded-2xl shadow-lg p-6 animate-pulse">
                  <div className="flex items-center justify-center h-32">
                    <div className="text-gray-400">Loading leaderboard...</div>
                  </div>
                </div>
              ) : errors.cityLeaderboard || errors.globalLeaderboard ? (
                <div className="bg-red-50 border border-red-200 rounded-2xl p-6">
                  <div className="text-red-600 text-center">
                    <div className="text-xl mb-1">⚠️</div>
                    <div className="text-sm">Error loading leaderboard</div>
                  </div>
                </div>
              ) : (
                <Leaderboard 
                  cityLeaderboard={cityLeaderboard} 
                  globalLeaderboard={globalLeaderboard} 
                />
              )}
              
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Edit Donation Modal */}
      <AnimatePresence>
        {isEditModalOpen && selectedDonation && (
          <EditDonationModal
            donation={selectedDonation}
            onUpdate={handleUpdateDonation}
            onClose={handleCloseModal}
          />
        )}
      </AnimatePresence>
    </div>
  );
  
  } catch (error) {
    console.error('Error in DonorDashboard component:', error);
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full mx-4">
          <div className="text-center">
            <div className="text-6xl mb-4">⚠️</div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">Dashboard Error</h2>
            <p className="text-gray-600 mb-4">
              There was an error loading your dashboard. Please try refreshing the page.
            </p>
            <button 
              onClick={() => window.location.reload()} 
              className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
            >
              Refresh Page
            </button>
          </div>
        </div>
      </div>
    );
  }
};

export default DonorDashboard;