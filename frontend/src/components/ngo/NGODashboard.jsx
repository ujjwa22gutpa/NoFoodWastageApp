import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import FilterBar from './FilterBar';
import DonationCard from './DonationCard';
import DonationDetailsModal from './DonationDetailsModal';
import LogoutButton from '../common/LogoutButton';

/**
 * NGODashboard Component
 * 
 * Main container for NGO dashboard with:
 * - State management for donations, filters, and modal
 * - Integration of FilterBar and DonationCard components
 * - Modal handling for donation details
 * - Mock data simulation (ready for backend integration)
 */
const NGODashboard = () => {
  // Mock data for donations
  const mockDonations = [
    {
      id: 1,
      foodType: "Cooked Meals",
      quantity: "50 servings",
      expiry: "3 hours",
      location: "Downtown, City Center",
      donorContact: "John Doe - 9876543210",
      donorEmail: "john.doe@email.com",
      status: "Pending",
      notes: "Vegetarian meals, ready to pick up. Please bring containers.",
      pickupAddress: "123 Main Street, Downtown, City Center, 12345",
      donationTime: "2025-09-15 14:30",
      estimatedValue: "$150"
    },
    {
      id: 2,
      foodType: "Fresh Produce",
      quantity: "25 kg",
      expiry: "8 hours",
      location: "Suburban Market",
      donorContact: "Sarah Johnson - 9876543211",
      donorEmail: "sarah.j@email.com",
      status: "Accepted",
      notes: "Mixed vegetables and fruits. Some items may have minor blemishes but are perfectly edible.",
      pickupAddress: "456 Market Road, Suburban Area, 12346",
      donationTime: "2025-09-15 10:15",
      estimatedValue: "$200"
    },
    {
      id: 3,
      foodType: "Packaged Food",
      quantity: "100 items",
      expiry: "24 hours",
      location: "Office Complex",
      donorContact: "Tech Corp - 9876543212",
      donorEmail: "donations@techcorp.com",
      status: "Pending",
      notes: "Unopened snacks and canned goods from office pantry clearance.",
      pickupAddress: "789 Business Drive, Office Complex, 12347",
      donationTime: "2025-09-15 16:00",
      estimatedValue: "$300"
    },
    {
      id: 4,
      foodType: "Baked Goods",
      quantity: "30 items",
      expiry: "6 hours",
      location: "Baker Street",
      donorContact: "Sweet Treats Bakery - 9876543213",
      donorEmail: "info@sweettreats.com",
      status: "Completed",
      notes: "End-of-day pastries and bread. All items are fresh and delicious.",
      pickupAddress: "321 Baker Street, Central District, 12348",
      donationTime: "2025-09-14 18:00",
      estimatedValue: "$120"
    },
    {
      id: 5,
      foodType: "Dairy Products",
      quantity: "40 units",
      expiry: "2 hours",
      location: "Grocery Store",
      donorContact: "Fresh Mart - 9876543214",
      donorEmail: "manager@freshmart.com",
      status: "Pending",
      notes: "Milk, yogurt, and cheese nearing expiry date. All properly refrigerated.",
      pickupAddress: "654 Shopping Plaza, Retail District, 12349",
      donationTime: "2025-09-15 17:30",
      estimatedValue: "$180"
    },
    {
      id: 6,
      foodType: "Cooked Meals",
      quantity: "75 servings",
      expiry: "4 hours",
      location: "Restaurant District",
      donorContact: "Golden Spoon Restaurant - 9876543215",
      donorEmail: "chef@goldenspoon.com",
      status: "Accepted",
      notes: "Buffet surplus - variety of hot dishes. Contains both vegetarian and non-vegetarian options.",
      pickupAddress: "987 Food Court, Restaurant District, 12350",
      donationTime: "2025-09-15 13:45",
      estimatedValue: "$400"
    }
  ];

  // State management
  const [donations, setDonations] = useState(mockDonations);
  const [filteredDonations, setFilteredDonations] = useState(mockDonations);
  const [filters, setFilters] = useState({
    foodType: '',
    status: '',
    search: ''
  });
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Filter donations based on current filters
  useEffect(() => {
    let filtered = donations;

    // Apply food type filter
    if (filters.foodType) {
      filtered = filtered.filter(donation => 
        donation.foodType === filters.foodType
      );
    }

    // Apply status filter
    if (filters.status) {
      filtered = filtered.filter(donation => 
        donation.status === filters.status
      );
    }

    // Apply search filter
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      filtered = filtered.filter(donation =>
        donation.donorContact.toLowerCase().includes(searchTerm) ||
        donation.location.toLowerCase().includes(searchTerm) ||
        donation.foodType.toLowerCase().includes(searchTerm) ||
        donation.notes.toLowerCase().includes(searchTerm)
      );
    }

    setFilteredDonations(filtered);
  }, [donations, filters]);

  // Handle filter changes
  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
  };

  // Handle search changes
  const handleSearchChange = (searchTerm) => {
    setFilters(prev => ({
      ...prev,
      search: searchTerm
    }));
  };

  // Clear all filters
  const handleClearFilters = () => {
    setFilters({
      foodType: '',
      status: '',
      search: ''
    });
  };

  // Open donation details modal
  const handleViewDetails = (donation) => {
    setSelectedDonation(donation);
    setIsModalOpen(true);
  };

  // Close modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedDonation(null);
  };

  // Handle donation status update
  const handleStatusUpdate = (donationId, newStatus) => {
    setDonations(prev => 
      prev.map(donation => 
        donation.id === donationId 
          ? { ...donation, status: newStatus }
          : donation
      )
    );
    
    // Close modal after status update
    handleCloseModal();
    
    // Show success message (you could replace this with a toast notification)
    alert(`Donation #${donationId} status updated to: ${newStatus}`);
  };

  // Get stats for dashboard header
  const getStats = () => {
    const pending = donations.filter(d => d.status === 'Pending').length;
    const accepted = donations.filter(d => d.status === 'Accepted').length;
    const completed = donations.filter(d => d.status === 'Completed').length;
    
    return { pending, accepted, completed, total: donations.length };
  };

  const stats = getStats();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <div className="container mx-auto px-4 py-8">
        
        {/* Header */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-800 mb-2 flex items-center">
                <span className="text-5xl mr-3">🏢</span>
                NGO Dashboard
              </h1>
              <p className="text-gray-600 text-lg">
                Manage food donation requests and connect with donors
              </p>
            </div>
            <div className="mt-4 md:mt-0">
              <LogoutButton size="xl" forceVisible={true} />
            </div>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <motion.div
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <div className="bg-white rounded-xl shadow-lg p-4 border-l-4 border-yellow-400">
            <h3 className="text-2xl font-bold text-yellow-600">{stats.pending}</h3>
            <p className="text-sm text-gray-600">Pending</p>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-4 border-l-4 border-blue-400">
            <h3 className="text-2xl font-bold text-blue-600">{stats.accepted}</h3>
            <p className="text-sm text-gray-600">Accepted</p>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-4 border-l-4 border-green-400">
            <h3 className="text-2xl font-bold text-green-600">{stats.completed}</h3>
            <p className="text-sm text-gray-600">Completed</p>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-4 border-l-4 border-indigo-400">
            <h3 className="text-2xl font-bold text-indigo-600">{stats.total}</h3>
            <p className="text-sm text-gray-600">Total</p>
          </div>
        </motion.div>

        {/* Filter Bar */}
        <FilterBar
          filters={filters}
          onFilterChange={handleFilterChange}
          onSearchChange={handleSearchChange}
          onClearFilters={handleClearFilters}
        />

        {/* Results Header */}
        <motion.div
          className="mb-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            {filteredDonations.length === donations.length 
              ? `All Donations (${filteredDonations.length})`
              : `Filtered Results (${filteredDonations.length} of ${donations.length})`
            }
          </h2>
          {filteredDonations.length === 0 && (
            <p className="text-gray-500">
              No donations match your current filters. Try adjusting your search criteria.
            </p>
          )}
        </motion.div>

        {/* Donations Grid */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          layout
        >
          <AnimatePresence>
            {filteredDonations.map((donation, index) => (
              <motion.div
                key={donation.id}
                layout
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
              >
                <DonationCard
                  donation={donation}
                  onViewDetails={handleViewDetails}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Empty State */}
        {filteredDonations.length === 0 && (
          <motion.div
            className="text-center py-12"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <span className="text-6xl mb-4 block">🔍</span>
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              No donations found
            </h3>
            <p className="text-gray-500 mb-4">
              Try adjusting your filters or search terms
            </p>
            <button
              onClick={handleClearFilters}
              className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors duration-200"
            >
              Clear Filters
            </button>
          </motion.div>
        )}
      </div>

      {/* Donation Details Modal */}
      <AnimatePresence>
        {isModalOpen && selectedDonation && (
          <DonationDetailsModal
            donation={selectedDonation}
            onClose={handleCloseModal}
            onStatusUpdate={handleStatusUpdate}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default NGODashboard;