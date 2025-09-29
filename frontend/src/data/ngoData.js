/**
 * Mock NGO Data
 * 
 * Sample NGO profiles and related data for development and testing
 */

export const NGO_STATUS = {
  PENDING: 'pending',
  VERIFIED: 'verified',
  REJECTED: 'rejected',
  SUSPENDED: 'suspended'
};

export const NGO_CATEGORIES = {
  FOOD_BANK: 'Food Bank',
  COMMUNITY_KITCHEN: 'Community Kitchen',
  HOMELESS_SHELTER: 'Homeless Shelter',
  ORPHANAGE: 'Orphanage',
  ELDERLY_CARE: 'Elderly Care',
  DISASTER_RELIEF: 'Disaster Relief',
  ENVIRONMENTAL: 'Environmental',
  EDUCATION: 'Education'
};

export const mockNGOProfiles = [
  {
    id: 1,
    name: "City Food Bank",
    email: "contact@cityfoodbank.org",
    phone: "9876543220",
    registrationNumber: "NGO001234",
    category: NGO_CATEGORIES.FOOD_BANK,
    description: "Dedicated to fighting hunger in our city by collecting and distributing food to those in need.",
    mission: "To ensure no one in our community goes to bed hungry by providing food assistance and nutrition education.",
    establishedYear: 2015,
    location: "Downtown, City Center",
    address: {
      street: "100 Charity Lane",
      city: "Downtown",
      state: "CA",
      zipCode: "12345",
      country: "USA"
    },
    coordinates: {
      lat: 28.6139,
      lng: 77.2090
    },
    status: NGO_STATUS.VERIFIED,
    verifiedAt: "2024-01-15T00:00:00Z",
    operationalAreas: [
      "Downtown",
      "City Center", 
      "Business District"
    ],
    serviceHours: {
      monday: { open: "08:00", close: "18:00" },
      tuesday: { open: "08:00", close: "18:00" },
      wednesday: { open: "08:00", close: "18:00" },
      thursday: { open: "08:00", close: "18:00" },
      friday: { open: "08:00", close: "18:00" },
      saturday: { open: "09:00", close: "16:00" },
      sunday: { open: "10:00", close: "14:00" }
    },
    capacity: {
      dailyMeals: 500,
      refrigeration: true,
      freezer: true,
      vehicles: 3
    },
    contact: {
      primaryContact: "Maria Rodriguez",
      position: "Operations Manager",
      email: "maria@cityfoodbank.org",
      phone: "9876543220"
    },
    documents: {
      registration: "/docs/ngo-1-registration.pdf",
      taxExemption: "/docs/ngo-1-tax.pdf",
      insurance: "/docs/ngo-1-insurance.pdf"
    },
    website: "https://cityfoodbank.org",
    socialMedia: {
      facebook: "https://facebook.com/cityfoodbank",
      twitter: "https://twitter.com/cityfoodbank",
      instagram: "https://instagram.com/cityfoodbank"
    },
    totalDonationsReceived: 245,
    totalMealsDistributed: 12500,
    rating: 4.8,
    reviews: 35
  },
  {
    id: 2,
    name: "Green Harvest NGO",
    email: "info@greenharvest.org",
    phone: "9876543221",
    registrationNumber: "NGO001235",
    category: NGO_CATEGORIES.ENVIRONMENTAL,
    description: "Focused on reducing food waste and promoting sustainable food practices in the community.",
    mission: "To create a sustainable food ecosystem by rescuing surplus food and educating communities about food waste reduction.",
    establishedYear: 2018,
    location: "Suburban Area",
    address: {
      street: "250 Green Valley Road",
      city: "Suburban",
      state: "CA",
      zipCode: "12346",
      country: "USA"
    },
    coordinates: {
      lat: 28.5355,
      lng: 77.3910
    },
    status: NGO_STATUS.VERIFIED,
    verifiedAt: "2024-03-20T00:00:00Z",
    operationalAreas: [
      "Suburban",
      "Green Valley",
      "Eco District"
    ],
    serviceHours: {
      monday: { open: "09:00", close: "17:00" },
      tuesday: { open: "09:00", close: "17:00" },
      wednesday: { open: "09:00", close: "17:00" },
      thursday: { open: "09:00", close: "17:00" },
      friday: { open: "09:00", close: "17:00" },
      saturday: { open: "10:00", close: "15:00" },
      sunday: { open: "closed", close: "closed" }
    },
    capacity: {
      dailyMeals: 200,
      refrigeration: true,
      freezer: false,
      vehicles: 2
    },
    contact: {
      primaryContact: "David Chen",
      position: "Program Director",
      email: "david@greenharvest.org",
      phone: "9876543221"
    },
    documents: {
      registration: "/docs/ngo-2-registration.pdf",
      taxExemption: "/docs/ngo-2-tax.pdf",
      insurance: "/docs/ngo-2-insurance.pdf"
    },
    website: "https://greenharvest.org",
    socialMedia: {
      facebook: "https://facebook.com/greenharvest",
      twitter: "https://twitter.com/greenharvest",
      instagram: "https://instagram.com/greenharvest"
    },
    totalDonationsReceived: 156,
    totalMealsDistributed: 7800,
    rating: 4.6,
    reviews: 22
  },
  {
    id: 3,
    name: "Community Kitchen",
    email: "hello@communitykitchen.org",
    phone: "9876543222",
    registrationNumber: "NGO001236",
    category: NGO_CATEGORIES.COMMUNITY_KITCHEN,
    description: "Providing free meals and cooking facilities to low-income families and individuals.",
    mission: "To strengthen communities by providing nutritious meals and teaching cooking skills to families in need.",
    establishedYear: 2020,
    location: "Retail District",
    address: {
      street: "75 Community Square",
      city: "Retail District",
      state: "CA",
      zipCode: "12349",
      country: "USA"
    },
    coordinates: {
      lat: 28.7041,
      lng: 77.1025
    },
    status: NGO_STATUS.VERIFIED,
    verifiedAt: "2024-05-10T00:00:00Z",
    operationalAreas: [
      "Retail District",
      "Community Square",
      "Market Area"
    ],
    serviceHours: {
      monday: { open: "06:00", close: "20:00" },
      tuesday: { open: "06:00", close: "20:00" },
      wednesday: { open: "06:00", close: "20:00" },
      thursday: { open: "06:00", close: "20:00" },
      friday: { open: "06:00", close: "20:00" },
      saturday: { open: "07:00", close: "19:00" },
      sunday: { open: "08:00", close: "18:00" }
    },
    capacity: {
      dailyMeals: 800,
      refrigeration: true,
      freezer: true,
      vehicles: 4
    },
    contact: {
      primaryContact: "Sarah Williams",
      position: "Kitchen Manager",
      email: "sarah@communitykitchen.org",
      phone: "9876543222"
    },
    documents: {
      registration: "/docs/ngo-3-registration.pdf",
      taxExemption: "/docs/ngo-3-tax.pdf",
      insurance: "/docs/ngo-3-insurance.pdf"
    },
    website: "https://communitykitchen.org",
    socialMedia: {
      facebook: "https://facebook.com/communitykitchen",
      twitter: "https://twitter.com/communitykitchen",
      instagram: "https://instagram.com/communitykitchen"
    },
    totalDonationsReceived: 189,
    totalMealsDistributed: 15600,
    rating: 4.9,
    reviews: 58
  }
];

export const mockNGOStats = {
  thisMonth: {
    donationsReceived: 25,
    mealsDistributed: 1200,
    kgProcessed: 150,
    volunteersActive: 15
  },
  allTime: {
    donationsReceived: 245,
    mealsDistributed: 12500,
    kgProcessed: 3200,
    volunteersTotal: 85,
    familiesHelped: 450,
    eventsOrganized: 35
  },
  efficiency: {
    avgResponseTime: 45, // minutes
    completionRate: 92, // percentage
    wasteReduction: 85 // percentage
  }
};

export const mockNGODonationRequests = [
  {
    id: 1,
    ngoId: 1,
    title: "Urgent: Hot Meals Needed for Evening Distribution",
    description: "We need cooked meals for 100+ people for our evening distribution program.",
    urgency: "high",
    requirements: {
      foodType: "Cooked Meals",
      quantity: "100+ servings",
      timeNeeded: "2025-09-15T18:00:00Z"
    },
    location: "Downtown, City Center",
    status: "active",
    createdAt: "2025-09-15T10:00:00Z",
    responses: 3
  },
  {
    id: 2,
    ngoId: 2,
    title: "Fresh Produce Needed for Sustainable Cooking Workshop",
    description: "Looking for fresh vegetables and fruits for our community cooking workshop this weekend.",
    urgency: "medium",
    requirements: {
      foodType: "Fresh Produce",
      quantity: "20-30 kg",
      timeNeeded: "2025-09-17T09:00:00Z"
    },
    location: "Suburban Area",
    status: "active",
    createdAt: "2025-09-14T14:30:00Z",
    responses: 1
  }
];

// Utility functions for working with NGO data
export const getVerifiedNGOs = () => {
  return mockNGOProfiles.filter(ngo => ngo.status === NGO_STATUS.VERIFIED);
};

export const getNGOsByCategory = (category) => {
  return mockNGOProfiles.filter(ngo => ngo.category === category);
};

export const getNGOsByLocation = (location) => {
  return mockNGOProfiles.filter(ngo => 
    ngo.operationalAreas.some(area => 
      area.toLowerCase().includes(location.toLowerCase())
    )
  );
};

export const getNGOsWithCapacity = (minCapacity) => {
  return mockNGOProfiles.filter(ngo => ngo.capacity.dailyMeals >= minCapacity);
};

// Default NGO profile for new registrations
export const defaultNGOProfile = {
  name: "",
  email: "",
  phone: "",
  registrationNumber: "",
  category: "",
  description: "",
  mission: "",
  establishedYear: new Date().getFullYear(),
  location: "",
  address: {
    street: "",
    city: "",
    state: "",
    zipCode: "",
    country: "USA"
  },
  coordinates: {
    lat: null,
    lng: null
  },
  status: NGO_STATUS.PENDING,
  operationalAreas: [],
  serviceHours: {
    monday: { open: "09:00", close: "17:00" },
    tuesday: { open: "09:00", close: "17:00" },
    wednesday: { open: "09:00", close: "17:00" },
    thursday: { open: "09:00", close: "17:00" },
    friday: { open: "09:00", close: "17:00" },
    saturday: { open: "09:00", close: "17:00" },
    sunday: { open: "closed", close: "closed" }
  },
  capacity: {
    dailyMeals: 0,
    refrigeration: false,
    freezer: false,
    vehicles: 0
  },
  contact: {
    primaryContact: "",
    position: "",
    email: "",
    phone: ""
  },
  documents: {
    registration: "",
    taxExemption: "",
    insurance: ""
  },
  website: "",
  socialMedia: {
    facebook: "",
    twitter: "",
    instagram: ""
  },
  totalDonationsReceived: 0,
  totalMealsDistributed: 0,
  rating: 0,
  reviews: 0
};