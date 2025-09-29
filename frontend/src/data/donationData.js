/**
 * Mock Donation Data
 * 
 * Sample donation records for development and testing
 */

export const DONATION_STATUS = {
  PENDING: 'Pending',
  ACCEPTED: 'Accepted',
  REJECTED: 'Rejected',
  COLLECTED: 'Collected',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled'
};

export const FOOD_TYPES = {
  COOKED_MEALS: 'Cooked Meals',
  FRESH_PRODUCE: 'Fresh Produce',
  PACKAGED_FOOD: 'Packaged Food',
  BAKED_GOODS: 'Baked Goods',
  DAIRY_PRODUCTS: 'Dairy Products',
  BEVERAGES: 'Beverages',
  FROZEN_FOOD: 'Frozen Food',
  CANNED_GOODS: 'Canned Goods'
};

export const mockDonations = [
  {
    id: 1,
    donorId: 1,
    donorName: "John Doe",
    donorContact: "9876543210",
    donorEmail: "john.doe@email.com",
    ngoId: 1,
    ngoName: "City Food Bank",
    foodType: FOOD_TYPES.COOKED_MEALS,
    quantity: "50 servings",
    expiryDateTime: "2025-09-15T18:00:00Z",
    location: "123 Main Street, Downtown",
    pickupAddress: "123 Main Street, Downtown, City Center, 12345",
    status: DONATION_STATUS.COMPLETED,
    createdAt: "2025-09-15T14:30:00Z",
    updatedAt: "2025-09-15T16:00:00Z",
    estimatedValue: 150,
    notes: "Vegetarian meals from company event",
    images: [
      "/images/donations/donation-1-1.jpg",
      "/images/donations/donation-1-2.jpg"
    ],
    coordinates: {
      lat: 28.6139,
      lng: 77.2090
    },
    dietaryInfo: {
      vegetarian: true,
      vegan: false,
      glutenFree: false,
      nuts: false,
      dairy: true
    },
    temperatureRequirement: "room",
    pickupWindow: {
      start: "2025-09-15T15:00:00Z",
      end: "2025-09-15T18:00:00Z"
    }
  },
  {
    id: 2,
    donorId: 2,
    donorName: "Sarah Johnson",
    donorContact: "9876543211",
    donorEmail: "sarah.j@email.com",
    ngoId: 2,
    ngoName: "Green Harvest NGO",
    foodType: FOOD_TYPES.FRESH_PRODUCE,
    quantity: "25 kg",
    expiryDateTime: "2025-09-16T10:00:00Z",
    location: "456 Garden Ave, Suburban",
    pickupAddress: "456 Market Road, Suburban Area, 12346",
    status: DONATION_STATUS.ACCEPTED,
    createdAt: "2025-09-14T16:20:00Z",
    updatedAt: "2025-09-15T09:00:00Z",
    estimatedValue: 200,
    notes: "Organic vegetables from home garden",
    images: [
      "/images/donations/donation-2-1.jpg"
    ],
    coordinates: {
      lat: 28.5355,
      lng: 77.3910
    },
    dietaryInfo: {
      vegetarian: true,
      vegan: true,
      glutenFree: true,
      nuts: false,
      dairy: false
    },
    temperatureRequirement: "refrigerated",
    pickupWindow: {
      start: "2025-09-16T08:00:00Z",
      end: "2025-09-16T12:00:00Z"
    }
  },
  {
    id: 3,
    donorId: 3,
    donorName: "Tech Corp",
    donorContact: "9876543212",
    donorEmail: "donations@techcorp.com",
    ngoId: null,
    ngoName: null,
    foodType: FOOD_TYPES.PACKAGED_FOOD,
    quantity: "100 items",
    expiryDateTime: "2025-09-20T23:59:00Z",
    location: "789 Office Park, Business District",
    pickupAddress: "789 Business Drive, Office Complex, 12347",
    status: DONATION_STATUS.PENDING,
    createdAt: "2025-09-15T09:15:00Z",
    updatedAt: "2025-09-15T09:15:00Z",
    estimatedValue: 300,
    notes: "Unopened snacks and canned goods",
    images: [],
    coordinates: {
      lat: 28.4595,
      lng: 77.0266
    },
    dietaryInfo: {
      vegetarian: true,
      vegan: false,
      glutenFree: false,
      nuts: true,
      dairy: true
    },
    temperatureRequirement: "room",
    pickupWindow: {
      start: "2025-09-20T09:00:00Z",
      end: "2025-09-20T17:00:00Z"
    }
  },
  {
    id: 4,
    donorId: 4,
    donorName: "Sweet Treats Bakery",
    donorContact: "9876543213",
    donorEmail: "info@sweettreats.com",
    ngoId: null,
    ngoName: null,
    foodType: FOOD_TYPES.BAKED_GOODS,
    quantity: "30 items",
    expiryDateTime: "2025-09-15T20:00:00Z",
    location: "321 Baker Street, Central",
    pickupAddress: "321 Baker Street, Central District, 12348",
    status: DONATION_STATUS.PENDING,
    createdAt: "2025-09-15T17:00:00Z",
    updatedAt: "2025-09-15T17:00:00Z",
    estimatedValue: 120,
    notes: "Fresh pastries and bread",
    images: [
      "/images/donations/donation-4-1.jpg",
      "/images/donations/donation-4-2.jpg",
      "/images/donations/donation-4-3.jpg"
    ],
    coordinates: {
      lat: 28.6304,
      lng: 77.2177
    },
    dietaryInfo: {
      vegetarian: true,
      vegan: false,
      glutenFree: false,
      nuts: false,
      dairy: true
    },
    temperatureRequirement: "room",
    pickupWindow: {
      start: "2025-09-15T18:00:00Z",
      end: "2025-09-15T21:00:00Z"
    }
  },
  {
    id: 5,
    donorId: 5,
    donorName: "Fresh Mart",
    donorContact: "9876543214",
    donorEmail: "manager@freshmart.com",
    ngoId: 3,
    ngoName: "Community Kitchen",
    foodType: FOOD_TYPES.DAIRY_PRODUCTS,
    quantity: "40 units",
    expiryDateTime: "2025-09-16T08:00:00Z",
    location: "654 Shopping Plaza, Retail",
    pickupAddress: "654 Shopping Plaza, Retail District, 12349",
    status: DONATION_STATUS.COMPLETED,
    createdAt: "2025-09-13T11:30:00Z",
    updatedAt: "2025-09-13T15:00:00Z",
    estimatedValue: 180,
    notes: "Milk, yogurt, and cheese",
    images: [],
    coordinates: {
      lat: 28.7041,
      lng: 77.1025
    },
    dietaryInfo: {
      vegetarian: true,
      vegan: false,
      glutenFree: true,
      nuts: false,
      dairy: true
    },
    temperatureRequirement: "refrigerated",
    pickupWindow: {
      start: "2025-09-16T06:00:00Z",
      end: "2025-09-16T10:00:00Z"
    }
  },
  {
    id: 6,
    donorId: 6,
    donorName: "Golden Spoon Restaurant",
    donorContact: "9876543215",
    donorEmail: "chef@goldenspoon.com",
    ngoId: 1,
    ngoName: "City Food Bank",
    foodType: FOOD_TYPES.COOKED_MEALS,
    quantity: "75 servings",
    expiryDateTime: "2025-09-15T17:45:00Z",
    location: "987 Food Court, Restaurant District",
    pickupAddress: "987 Food Court, Restaurant District, 12350",
    status: DONATION_STATUS.ACCEPTED,
    createdAt: "2025-09-15T13:45:00Z",
    updatedAt: "2025-09-15T14:30:00Z",
    estimatedValue: 400,
    notes: "Buffet surplus - variety of hot dishes. Contains both vegetarian and non-vegetarian options.",
    images: [
      "/images/donations/donation-6-1.jpg"
    ],
    coordinates: {
      lat: 28.5494,
      lng: 77.2500
    },
    dietaryInfo: {
      vegetarian: false,
      vegan: false,
      glutenFree: false,
      nuts: false,
      dairy: true
    },
    temperatureRequirement: "hot",
    pickupWindow: {
      start: "2025-09-15T14:00:00Z",
      end: "2025-09-15T18:00:00Z"
    }
  }
];

// Utility functions for working with donations
export const getDonationsByStatus = (status) => {
  return mockDonations.filter(donation => donation.status === status);
};

export const getDonationsByDonor = (donorId) => {
  return mockDonations.filter(donation => donation.donorId === donorId);
};

export const getDonationsByNGO = (ngoId) => {
  return mockDonations.filter(donation => donation.ngoId === ngoId);
};

export const getDonationsByFoodType = (foodType) => {
  return mockDonations.filter(donation => donation.foodType === foodType);
};

export const getAvailableDonations = () => {
  return mockDonations.filter(donation => 
    donation.status === DONATION_STATUS.PENDING || 
    donation.status === DONATION_STATUS.ACCEPTED
  );
};

export const getExpiringSoonDonations = (hoursThreshold = 6) => {
  const thresholdTime = new Date(Date.now() + hoursThreshold * 60 * 60 * 1000);
  
  return mockDonations.filter(donation => {
    const expiryDate = new Date(donation.expiryDateTime);
    return expiryDate <= thresholdTime && donation.status === DONATION_STATUS.PENDING;
  });
};

// Default donation object for forms
export const defaultDonation = {
  donorId: null,
  donorName: "",
  donorContact: "",
  donorEmail: "",
  ngoId: null,
  ngoName: null,
  foodType: "",
  quantity: "",
  expiryDateTime: "",
  location: "",
  pickupAddress: "",
  status: DONATION_STATUS.PENDING,
  estimatedValue: 0,
  notes: "",
  images: [],
  coordinates: {
    lat: null,
    lng: null
  },
  dietaryInfo: {
    vegetarian: false,
    vegan: false,
    glutenFree: false,
    nuts: false,
    dairy: false
  },
  temperatureRequirement: "room",
  pickupWindow: {
    start: "",
    end: ""
  }
};