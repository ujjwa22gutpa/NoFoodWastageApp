/**
 * Mock Donor Data
 * 
 * Sample donor profiles and related data for development and testing
 */

export const mockDonorProfiles = [
  {
    id: 1,
    name: "John Doe",
    email: "john.doe@email.com",
    phone: "9876543210",
    joinDate: "2025-01-15",
    location: "Downtown, City Center",
    address: {
      street: "123 Main Street",
      city: "Downtown",
      state: "CA",
      zipCode: "12345",
      country: "USA"
    },
    preferences: {
      notifications: {
        email: true,
        sms: false,
        push: true
      },
      donationTypes: ["cooked-meals", "fresh-produce", "packaged-food"],
      maxDistance: 10 // km
    },
    verified: true,
    totalDonations: 47,
    totalMeals: 1250,
    totalKgDonated: 340,
    totalValue: 3200
  },
  {
    id: 2,
    name: "Sarah Johnson",
    email: "sarah.j@email.com",
    phone: "9876543211",
    joinDate: "2024-12-20",
    location: "Suburban Area",
    address: {
      street: "456 Garden Avenue",
      city: "Suburban",
      state: "CA",
      zipCode: "12346",
      country: "USA"
    },
    preferences: {
      notifications: {
        email: true,
        sms: true,
        push: true
      },
      donationTypes: ["fresh-produce", "baked-goods"],
      maxDistance: 5
    },
    verified: true,
    totalDonations: 32,
    totalMeals: 850,
    totalKgDonated: 220,
    totalValue: 2100
  }
];

export const mockDonorStats = {
  thisMonth: {
    donations: 15,
    meals: 320,
    kgDonated: 85,
    estimatedValue: 950
  },
  allTime: {
    donations: 47,
    meals: 1250,
    kgDonated: 340,
    estimatedValue: 3200,
    ngoPartners: 8,
    citiesHelped: 3
  },
  currentRank: 12,
  cityRank: 5,
  trending: {
    donationsChange: 15, // percentage
    mealsChange: 22,
    valueChange: 18
  }
};

export const mockDonorBadges = [
  { 
    id: 1, 
    name: "First Donation", 
    description: "Made your first donation", 
    icon: "🎉",
    earned: true, 
    earnedDate: "2025-01-20",
    rarity: "common"
  },
  { 
    id: 2, 
    name: "Generous Heart", 
    description: "Donated 100+ meals", 
    icon: "❤️",
    earned: true, 
    earnedDate: "2025-03-15",
    rarity: "uncommon"
  },
  { 
    id: 3, 
    name: "Community Hero", 
    description: "Donated 500+ meals", 
    icon: "🦸",
    earned: true, 
    earnedDate: "2025-07-22",
    rarity: "rare"
  },
  { 
    id: 4, 
    name: "Sustainability Champion", 
    description: "Prevented 100kg+ food waste", 
    icon: "🌱",
    earned: true, 
    earnedDate: "2025-08-10",
    rarity: "rare"
  },
  { 
    id: 5, 
    name: "Golden Donor", 
    description: "Donate 1000+ meals", 
    icon: "🏆",
    earned: false, 
    progress: 75,
    rarity: "epic"
  },
  { 
    id: 6, 
    name: "City Leader", 
    description: "Top 10 donor in your city", 
    icon: "👑",
    earned: false, 
    progress: 20,
    rarity: "legendary"
  }
];

export const mockCityLeaderboard = [
  { rank: 1, name: "Sarah Johnson", meals: 450, city: "Downtown", avatar: "👩", donations: 32 },
  { rank: 2, name: "Michael Chen", meals: 420, city: "Downtown", avatar: "👨", donations: 28 },
  { rank: 3, name: "Emily Davis", meals: 380, city: "Downtown", avatar: "👩", donations: 25 },
  { rank: 4, name: "David Wilson", meals: 350, city: "Downtown", avatar: "👨", donations: 22 },
  { rank: 5, name: "John Doe", meals: 320, city: "Downtown", avatar: "👨", donations: 20, isCurrentUser: true },
  { rank: 6, name: "Lisa Brown", meals: 280, city: "Downtown", avatar: "👩", donations: 18 },
  { rank: 7, name: "Robert Miller", meals: 250, city: "Downtown", avatar: "👨", donations: 16 }
];

export const mockGlobalLeaderboard = [
  { rank: 1, name: "Amanda Rodriguez", meals: 1250, city: "São Paulo, Brazil", avatar: "👩", donations: 85 },
  { rank: 2, name: "Hiroshi Tanaka", meals: 1180, city: "Tokyo, Japan", avatar: "👨", donations: 82 },
  { rank: 3, name: "Emma Thompson", meals: 1050, city: "London, UK", avatar: "👩", donations: 78 },
  { rank: 4, name: "Rajesh Patel", meals: 980, city: "Mumbai, India", avatar: "👨", donations: 75 },
  { rank: 5, name: "Maria Garcia", meals: 920, city: "Mexico City, Mexico", avatar: "👩", donations: 72 },
  { rank: 6, name: "James O'Connor", meals: 850, city: "Dublin, Ireland", avatar: "👨", donations: 68 },
  { rank: 7, name: "Chen Wei", meals: 780, city: "Shanghai, China", avatar: "👨", donations: 65 },
  { rank: 8, name: "Sophie Dubois", meals: 720, city: "Paris, France", avatar: "👩", donations: 62 },
  { rank: 9, name: "Mohammed Al-Hassan", meals: 680, city: "Dubai, UAE", avatar: "👨", donations: 58 },
  { rank: 10, name: "Anna Kowalski", meals: 650, city: "Warsaw, Poland", avatar: "👩", donations: 55 },
  { rank: 11, name: "Luis Santos", meals: 620, city: "Rio de Janeiro, Brazil", avatar: "👨", donations: 52 },
  { rank: 12, name: "Sarah Johnson", meals: 450, city: "Downtown", avatar: "👩", donations: 32 },
  { rank: 13, name: "Michael Chen", meals: 420, city: "Downtown", avatar: "👨", donations: 28 },
  { rank: 14, name: "Emily Davis", meals: 380, city: "Downtown", avatar: "👩", donations: 25 },
  { rank: 15, name: "David Wilson", meals: 350, city: "Downtown", avatar: "👨", donations: 22 },
  { rank: 16, name: "John Doe", meals: 320, city: "Downtown", avatar: "👨", donations: 20, isCurrentUser: true }
];

// Default donor profile for new users
export const defaultDonorProfile = {
  name: "",
  email: "",
  phone: "",
  location: "",
  address: {
    street: "",
    city: "",
    state: "",
    zipCode: "",
    country: "USA"
  },
  preferences: {
    notifications: {
      email: true,
      sms: false,
      push: true
    },
    donationTypes: [],
    maxDistance: 10
  },
  verified: false,
  totalDonations: 0,
  totalMeals: 0,
  totalKgDonated: 0,
  totalValue: 0
};