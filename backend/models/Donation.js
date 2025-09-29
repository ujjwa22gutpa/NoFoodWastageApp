import mongoose from 'mongoose';
import { 
  DONATION_STATUS, 
  FOOD_TYPES, 
  VALIDATION_RULES,
  calculateImpact,
  isDonationExpired 
} from '../config/businessRules.js';

/**
 * Donation Schema for Food Connect Platform
 * 
 * Represents food donations made by donors, including:
 * - Food details and quantities
 * - Pickup location and timing
 * - Status workflow management
 * - NGO assignment tracking
 * - Impact calculations (meals, kg, value)
 * - Audit trail with timestamps
 */

const donationSchema = new mongoose.Schema({
  // === DONOR INFORMATION ===
  donorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Donor ID is required'],
    index: true
  },
  
  // === FOOD DETAILS ===
  foodType: {
    type: String,
    required: [true, 'Food type is required'],
    enum: {
      values: Object.values(FOOD_TYPES),
      message: 'Invalid food type. Must be one of: {VALUES}'
    },
    index: true
  },
  
  quantity: {
    type: String,
    required: [true, 'Quantity is required'],
    trim: true,
    minlength: [VALIDATION_RULES.DONATION.MIN_QUANTITY_LENGTH, 'Quantity is too short'],
    maxlength: [VALIDATION_RULES.DONATION.MAX_QUANTITY_LENGTH, 'Quantity is too long']
  },
  
  description: {
    type: String,
    trim: true,
    maxlength: [VALIDATION_RULES.DONATION.MAX_DESCRIPTION_LENGTH, 'Description is too long']
  },
  
  notes: {
    type: String,
    trim: true,
    maxlength: [VALIDATION_RULES.DONATION.MAX_NOTES_LENGTH, 'Notes are too long']
  },
  
  // === TIMING ===
  expiryDateTime: {
    type: Date,
    required: [true, 'Expiry date and time is required'],
    validate: {
      validator: function(value) {
        // Expiry must be in the future when creating
        return this.isNew ? value > new Date() : true;
      },
      message: 'Expiry date must be in the future'
    },
    index: true
  },
  
  // === LOCATION ===
  location: {
    address: {
      type: String,
      required: [true, 'Pickup address is required'],
      trim: true,
      minlength: [VALIDATION_RULES.DONATION.MIN_LOCATION_LENGTH, 'Address is too short'],
      maxlength: [VALIDATION_RULES.DONATION.MAX_LOCATION_LENGTH, 'Address is too long']
    },
    coordinates: {
      lat: {
        type: Number,
        min: [-90, 'Latitude must be between -90 and 90'],
        max: [90, 'Latitude must be between -90 and 90']
      },
      lng: {
        type: Number,
        min: [-180, 'Longitude must be between -180 and 180'],
        max: [180, 'Longitude must be between -180 and 180']
      }
    },
    city: {
      type: String,
      trim: true,
      index: true
    },
    region: {
      type: String,
      trim: true
    }
  },
  
  // === STATUS WORKFLOW ===
  status: {
    type: String,
    required: true,
    enum: {
      values: Object.values(DONATION_STATUS),
      message: 'Invalid status. Must be one of: {VALUES}'
    },
    default: DONATION_STATUS.PENDING,
    index: true
  },
  
  // === NGO ASSIGNMENT ===
  assignedNGO: {
    ngoId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    assignedAt: {
      type: Date,
      default: null
    },
    claimedAt: {
      type: Date,
      default: null
    }
  },
  
  // === IMPACT METRICS (Auto-calculated) ===
  impact: {
    estimatedMeals: {
      type: Number,
      min: 0,
      default: 0
    },
    estimatedKg: {
      type: Number,
      min: 0,
      default: 0
    },
    estimatedValue: {
      type: Number,
      min: 0,
      default: 0
    }
  },
  
  // === AUDIT TRAIL ===
  statusHistory: [{
    status: {
      type: String,
      enum: Object.values(DONATION_STATUS),
      required: true
    },
    changedAt: {
      type: Date,
      default: Date.now
    },
    changedBy: {
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      userType: {
        type: String,
        enum: ['donor', 'ngo', 'system']
      }
    },
    reason: {
      type: String,
      trim: true
    }
  }],
  
  // === COMPLETION DATA ===
  completionData: {
    pickedUpAt: {
      type: Date,
      default: null
    },
    completedAt: {
      type: Date,
      default: null
    },
    cancelledAt: {
      type: Date,
      default: null
    },
    cancellationReason: {
      type: String,
      trim: true
    }
  },
  
  // === METADATA ===
  isActive: {
    type: Boolean,
    default: true,
    index: true
  },
  
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }]
  
}, {
  timestamps: true, // Adds createdAt and updatedAt
  collection: 'donations'
});

// === INDEXES FOR PERFORMANCE ===
donationSchema.index({ donorId: 1, status: 1 });
donationSchema.index({ status: 1, expiryDateTime: 1 });
donationSchema.index({ 'location.city': 1, status: 1 });
donationSchema.index({ createdAt: -1 });
donationSchema.index({ 'assignedNGO.ngoId': 1, status: 1 });

// === PRE-SAVE MIDDLEWARE ===

// Calculate impact metrics before saving
donationSchema.pre('save', function(next) {
  try {
    // Only calculate impact if food type or quantity changed
    if (this.isModified('foodType') || this.isModified('quantity') || this.isNew) {
      const impact = calculateImpact(this.foodType, this.quantity);
      this.impact.estimatedMeals = impact.meals;
      this.impact.estimatedKg = impact.kg;
      this.impact.estimatedValue = impact.value;
    }
    
    // Add to status history if status changed
    if (this.isModified('status') && !this.isNew) {
      this.statusHistory.push({
        status: this.status,
        changedAt: new Date(),
        changedBy: {
          userId: this._statusChangedBy?.userId,
          userType: this._statusChangedBy?.userType || 'system'
        },
        reason: this._statusChangeReason
      });
    }
    
    // Set completion timestamps
    if (this.isModified('status')) {
      const now = new Date();
      
      switch (this.status) {
        case DONATION_STATUS.PICKED_UP:
          if (!this.completionData.pickedUpAt) {
            this.completionData.pickedUpAt = now;
          }
          break;
        case DONATION_STATUS.COMPLETED:
          if (!this.completionData.completedAt) {
            this.completionData.completedAt = now;
          }
          break;
        case DONATION_STATUS.CANCELLED:
          if (!this.completionData.cancelledAt) {
            this.completionData.cancelledAt = now;
          }
          break;
      }
    }
    
    next();
  } catch (error) {
    next(error);
  }
});

// === INSTANCE METHODS ===

// Check if donation is expired
donationSchema.methods.isExpired = function() {
  return isDonationExpired(this.expiryDateTime);
};

// Check if donation can be edited
donationSchema.methods.canBeEditedBy = function(userId, userRole) {
  // Only the donor can edit their own donations
  if (userRole !== 'donor' || !this.donorId.equals(userId)) {
    return false;
  }
  
  // Can only edit in Pending or Accepted status
  return [DONATION_STATUS.PENDING, DONATION_STATUS.ACCEPTED].includes(this.status);
};

// Check if donation can be claimed by NGO
donationSchema.methods.canBeClaimedBy = function(ngoId, userRole) {
  if (userRole !== 'ngo') return false;
  if (this.status !== DONATION_STATUS.PENDING) return false;
  if (this.isExpired()) return false;
  
  return true;
};

// Update status with audit trail
donationSchema.methods.updateStatus = function(newStatus, changedBy, reason = '') {
  this.status = newStatus;
  this._statusChangedBy = changedBy;
  this._statusChangeReason = reason;
  return this.save();
};

// Assign to NGO
donationSchema.methods.assignToNGO = function(ngoId, assignedBy) {
  this.assignedNGO.ngoId = ngoId;
  this.assignedNGO.assignedAt = new Date();
  this.assignedNGO.claimedAt = new Date();
  this.status = DONATION_STATUS.ACCEPTED;
  this._statusChangedBy = assignedBy;
  this._statusChangeReason = 'Claimed by NGO';
  return this.save();
};

// === STATIC METHODS ===

// Find donations by donor with pagination and filtering
donationSchema.statics.findByDonor = function(donorId, options = {}) {
  const {
    status = null,
    limit = 20,
    skip = 0,
    sortBy = 'createdAt',
    sortOrder = -1
  } = options;
  const query = { donorId, isActive: true };
  if (status) query.status = status;
  return this.find(query)
    .populate('assignedNGO.ngoId', 'name organizationName email')
    .sort({ [sortBy]: sortOrder })
    .limit(limit)
    .skip(skip)
    .lean();
};

// Aggregate donation statistics for a donor
donationSchema.statics.getStatsForDonor = function(donorId, timeframe = 'all') {
  const matchStage = { donorId, isActive: true, status: { $ne: DONATION_STATUS.CANCELLED } };
  
  // Add time filter if needed
  if (timeframe === 'monthly') {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    matchStage.createdAt = { $gte: thirtyDaysAgo };
  }
  
  return this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalDonations: { $sum: 1 },
        totalMeals: { $sum: '$impact.estimatedMeals' },
        totalKg: { $sum: '$impact.estimatedKg' },
        totalValue: { $sum: '$impact.estimatedValue' },
        completedDonations: {
          $sum: { $cond: [{ $eq: ['$status', DONATION_STATUS.COMPLETED] }, 1, 0] }
        },
        activeDonations: {
          $sum: { 
            $cond: [
              { $in: ['$status', [DONATION_STATUS.PENDING, DONATION_STATUS.ACCEPTED, DONATION_STATUS.PICKED_UP]] }, 
              1, 
              0
            ] 
          }
        }
      }
    }
  ]);
};

// === VIRTUAL PROPERTIES ===

// Get time until expiry
donationSchema.virtual('timeUntilExpiry').get(function() {
  const now = new Date();
  const expiry = new Date(this.expiryDateTime);
  const diffMs = expiry - now;
  if (diffMs <= 0) return { expired: true };
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  return {
    expired: false,
    hours: diffHours,
    minutes: diffMinutes,
    totalMinutes: Math.floor(diffMs / (1000 * 60))
  };
});

// === EXPORT MODEL ===
const Donation = mongoose.model('Donation', donationSchema);

export default Donation;