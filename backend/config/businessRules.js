/**
 * Business Rules Configuration for Food Connect
 * 
 * This file defines all core business logic, constants, and rules
 * that drive the Food Connect platform functionality.
 * 
 * Centralizing these rules ensures consistency across the application
 * and makes it easy to modify business logic when needed.
 */

// ==========================
// DONATION STATUS WORKFLOW
// ==========================

export const DONATION_STATUS = {
  PENDING: 'Pending',
  ACCEPTED: 'Accepted', 
  PICKED_UP: 'PickedUp',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled'
};

export const STATUS_WORKFLOW = {
  [DONATION_STATUS.PENDING]: [DONATION_STATUS.ACCEPTED, DONATION_STATUS.CANCELLED],
  [DONATION_STATUS.ACCEPTED]: [DONATION_STATUS.PICKED_UP, DONATION_STATUS.CANCELLED],
  [DONATION_STATUS.PICKED_UP]: [DONATION_STATUS.COMPLETED, DONATION_STATUS.CANCELLED],
  [DONATION_STATUS.COMPLETED]: [], // Terminal status
  [DONATION_STATUS.CANCELLED]: []  // Terminal status
};

// Status that allow donation editing by donor
export const EDITABLE_STATUS = [DONATION_STATUS.PENDING, DONATION_STATUS.ACCEPTED];

// ==========================
// FOOD TYPE CATEGORIES
// ==========================

export const FOOD_TYPES = {
  COOKED_MEALS: 'Cooked Meals',
  FRESH_PRODUCE: 'Fresh Produce', 
  PACKAGED_FOOD: 'Packaged Food',
  DAIRY_PRODUCTS: 'Dairy Products',
  BAKED_GOODS: 'Baked Goods',
  BEVERAGES: 'Beverages',
  CANNED_GOODS: 'Canned Goods',
  FROZEN_ITEMS: 'Frozen Items'
};

// ==========================
// IMPACT CALCULATION RULES
// ==========================

// Conversion rates for calculating meals from different food types
export const MEAL_CONVERSION_RATES = {
  [FOOD_TYPES.COOKED_MEALS]: {
    // Direct meal count from servings
    mealsPerServing: 1,
    kgPerServing: 0.3, // Average 300g per serving
    valuePerServing: 3.00 // $3 per meal
  },
  [FOOD_TYPES.FRESH_PRODUCE]: {
    // 1kg produce = ~1.6 meals (vegetables/fruits)
    mealsPerKg: 1.6,
    valuePerKg: 8.00 // $8 per kg
  },
  [FOOD_TYPES.PACKAGED_FOOD]: {
    // Estimated based on typical package sizes
    mealsPerItem: 2.5,
    kgPerItem: 0.4,
    valuePerItem: 3.50
  },
  [FOOD_TYPES.DAIRY_PRODUCTS]: {
    mealsPerItem: 1.2, // Milk, yogurt servings
    kgPerItem: 0.25,
    valuePerItem: 2.50
  },
  [FOOD_TYPES.BAKED_GOODS]: {
    mealsPerItem: 1.0, // Bread, pastries
    kgPerItem: 0.15,
    valuePerItem: 2.00
  },
  [FOOD_TYPES.BEVERAGES]: {
    mealsPerItem: 0.5, // Supplementary to meals
    kgPerItem: 0.3,
    valuePerItem: 1.50
  },
  [FOOD_TYPES.CANNED_GOODS]: {
    mealsPerItem: 2.0, // Canned foods
    kgPerItem: 0.4,
    valuePerItem: 2.75
  },
  [FOOD_TYPES.FROZEN_ITEMS]: {
    mealsPerKg: 2.5,
    valuePerKg: 6.00
  }
};

// ==========================
// NGO ASSIGNMENT LOGIC
// ==========================

export const NGO_ASSIGNMENT = {
  // Assignment method: 'MANUAL_CLAIM', 'AUTO_MATCH', 'HYBRID'
  METHOD: 'MANUAL_CLAIM', // NGOs browse and manually claim donations
  
  // Time limits
  AUTO_CANCEL_HOURS: 24, // Auto-cancel if no NGO claims within 24 hours
  PICKUP_DEADLINE_HOURS: 4, // NGO must pick up within 4 hours of expiry
  
  // Distance limits for auto-matching (if implemented later)
  MAX_DISTANCE_KM: 15,
  
  // Priority factors for auto-matching
  PRIORITY_FACTORS: {
    DISTANCE: 0.4,
    NGO_CAPACITY: 0.3,
    RESPONSE_TIME: 0.3
  }
};

// ==========================
// BADGE CRITERIA & ACHIEVEMENTS
// ==========================

export const BADGE_CRITERIA = {
  FIRST_DONATION: {
    id: 'first_donation',
    name: 'First Donation',
    description: 'Made your first donation',
    icon: '🌟',
    tier: 'bronze',
    requirements: { donations: 1 }
  },
  GENEROUS_HEART: {
    id: 'generous_heart',
    name: 'Generous Heart', 
    description: 'Donated 100+ meals',
    icon: '❤️',
    tier: 'bronze',
    requirements: { meals: 100 }
  },
  COMMUNITY_HERO: {
    id: 'community_hero',
    name: 'Community Hero',
    description: 'Donated 500+ meals',
    icon: '🦸',
    tier: 'silver',
    requirements: { meals: 500 }
  },
  SUSTAINABILITY_CHAMPION: {
    id: 'sustainability_champion',
    name: 'Sustainability Champion',
    description: 'Prevented 100kg+ food waste',
    icon: '🌱',
    tier: 'silver', 
    requirements: { kgDonated: 100 }
  },
  GOLDEN_DONOR: {
    id: 'golden_donor',
    name: 'Golden Donor',
    description: 'Donated 1000+ meals',
    icon: '🏆',
    tier: 'gold',
    requirements: { meals: 1000 }
  },
  CITY_LEADER: {
    id: 'city_leader',
    name: 'City Leader',
    description: 'Top 10 donor in your city',
    icon: '👑',
    tier: 'platinum',
    requirements: { cityRank: 10 } // Must be in top 10
  },
  CONSISTENCY_KING: {
    id: 'consistency_king',
    name: 'Consistency King',
    description: 'Donated for 30 consecutive days',
    icon: '🔥',
    tier: 'silver',
    requirements: { consecutiveDays: 30 }
  },
  VALUE_CREATOR: {
    id: 'value_creator',
    name: 'Value Creator',
    description: 'Created $1000+ in food value',
    icon: '💎',
    tier: 'gold',
    requirements: { totalValue: 1000 }
  }
};

export const BADGE_TIERS = {
  BRONZE: 'bronze',
  SILVER: 'silver', 
  GOLD: 'gold',
  PLATINUM: 'platinum'
};

// ==========================
// TIME CONSTANTS
// ==========================

export const TIME_CONSTANTS = {
  // Minimum time before expiry to accept donations
  MIN_HOURS_BEFORE_EXPIRY: 2,
  
  // Maximum donation validity period
  MAX_DONATION_VALIDITY_DAYS: 7,
  
  // Stats aggregation periods
  MONTHLY_STATS_DAYS: 30,
  WEEKLY_STATS_DAYS: 7,
  
  // Cache expiry times (in seconds)
  LEADERBOARD_CACHE_TTL: 300, // 5 minutes
  STATS_CACHE_TTL: 600, // 10 minutes
  BADGE_CACHE_TTL: 1800 // 30 minutes
};

// ==========================
// VALIDATION RULES
// ==========================

export const VALIDATION_RULES = {
  DONATION: {
    MIN_QUANTITY_LENGTH: 1,
    MAX_QUANTITY_LENGTH: 100,
    MIN_LOCATION_LENGTH: 10,
    MAX_LOCATION_LENGTH: 200,
    MAX_NOTES_LENGTH: 500,
    MAX_DESCRIPTION_LENGTH: 300
  },
  
  USER: {
    MIN_NAME_LENGTH: 2,
    MAX_NAME_LENGTH: 50,
    MIN_ORG_NAME_LENGTH: 3,
    MAX_ORG_NAME_LENGTH: 100
  }
};

// ==========================
// API RESPONSE CONSTANTS
// ==========================

export const API_MESSAGES = {
  SUCCESS: {
    DONATION_CREATED: 'Donation created successfully',
    DONATION_UPDATED: 'Donation updated successfully', 
    DONATION_CANCELLED: 'Donation cancelled successfully',
    STATUS_UPDATED: 'Donation status updated successfully'
  },
  
  ERROR: {
    DONATION_NOT_FOUND: 'Donation not found',
    UNAUTHORIZED_ACCESS: 'You are not authorized to access this donation',
    INVALID_STATUS_TRANSITION: 'Invalid status transition',
    DONATION_EXPIRED: 'Cannot modify expired donation',
    DONATION_NOT_EDITABLE: 'Donation cannot be edited in current status'
  }
};

// ==========================
// HELPER FUNCTIONS
// ==========================

/**
 * Calculate impact metrics from donation data
 */
export const calculateImpact = (foodType, quantity, quantityUnit = 'servings') => {
  const rules = MEAL_CONVERSION_RATES[foodType];
  if (!rules) {
    throw new Error(`Unknown food type: ${foodType}`);
  }
  
  let meals = 0;
  let kg = 0;
  let value = 0;
  
  // Parse quantity (e.g., "50 servings", "25 kg", "100 items")
  const numericQuantity = parseFloat(quantity) || 0;
  
  // Check if quantity string contains weight indicators
  const quantityStr = quantity.toString().toLowerCase();
  const isKgQuantity = quantityStr.includes('kg') || quantityStr.includes('kilogram');
  
  if (foodType === FOOD_TYPES.COOKED_MEALS) {
    meals = numericQuantity * rules.mealsPerServing;
    kg = numericQuantity * rules.kgPerServing;
    value = numericQuantity * rules.valuePerServing;
  } else if (foodType === FOOD_TYPES.FRESH_PRODUCE || foodType === FOOD_TYPES.FROZEN_ITEMS) {
    if (isKgQuantity) {
      meals = numericQuantity * rules.mealsPerKg;
      kg = numericQuantity;
      value = numericQuantity * rules.valuePerKg;
    } else {
      // Assume items if not kg
      meals = numericQuantity * (rules.mealsPerItem || 1);
      kg = numericQuantity * (rules.kgPerItem || 0.3);
      value = numericQuantity * (rules.valuePerItem || 3);
    }
  } else {
    // Other food types (packaged, dairy, baked, etc.)
    meals = numericQuantity * rules.mealsPerItem;
    kg = numericQuantity * rules.kgPerItem;
    value = numericQuantity * rules.valuePerItem;
  }
  
  return {
    meals: Math.round(meals),
    kg: Math.round(kg * 100) / 100, // Round to 2 decimal places
    value: Math.round(value * 100) / 100
  };
};

/**
 * Check if status transition is valid
 */
export const isValidStatusTransition = (currentStatus, newStatus) => {
  const allowedTransitions = STATUS_WORKFLOW[currentStatus] || [];
  return allowedTransitions.includes(newStatus);
};

/**
 * Check if donation can be edited by donor
 */
export const isDonationEditable = (status) => {
  return EDITABLE_STATUS.includes(status);
};

/**
 * Check if donation is expired
 */
export const isDonationExpired = (expiryDateTime) => {
  return new Date(expiryDateTime) < new Date();
};

/**
 * Calculate badge progress for a user
 */
export const calculateBadgeProgress = (userStats, badge) => {
  const requirements = badge.requirements;
  let progress = 0;
  
  if (requirements.donations) {
    progress = Math.min(100, (userStats.totalDonations / requirements.donations) * 100);
  } else if (requirements.meals) {
    progress = Math.min(100, (userStats.totalMeals / requirements.meals) * 100);
  } else if (requirements.kgDonated) {
    progress = Math.min(100, (userStats.totalKg / requirements.kgDonated) * 100);
  } else if (requirements.totalValue) {
    progress = Math.min(100, (userStats.totalValue / requirements.totalValue) * 100);
  } else if (requirements.cityRank) {
    progress = userStats.cityRank <= requirements.cityRank ? 100 : 0;
  }
  
  return Math.round(progress);
};

export default {
  DONATION_STATUS,
  STATUS_WORKFLOW,
  EDITABLE_STATUS,
  FOOD_TYPES,
  MEAL_CONVERSION_RATES,
  NGO_ASSIGNMENT,
  BADGE_CRITERIA,
  BADGE_TIERS,
  TIME_CONSTANTS,
  VALIDATION_RULES,
  API_MESSAGES,
  calculateImpact,
  isValidStatusTransition,
  isDonationEditable,
  isDonationExpired,
  calculateBadgeProgress
};