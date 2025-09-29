import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

/**
 * User Model for FoodConnect Authentication System
 * 
 * Supports two user roles:
 * - donor: Individual food donors
 * - ngo: Non-governmental organizations that receive donations
 * 
 * Features:
 * - Password hashing with bcrypt (salt rounds: 10)
 * - Email uniqueness validation
 * - Role-based conditional fields
 * - Automatic timestamps
 */

const { Schema } = mongoose;

// Define the User schema
const userSchema = new Schema({
  // Contact person name (for NGO) or full name (for donor)
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters long'],
    maxlength: [100, 'Name cannot exceed 100 characters']
  },

  // Email address - used for login and communication
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
      'Please enter a valid email address'
    ]
  },

  // Password - will be hashed before saving
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters long']
  },

  // User role - determines access permissions and required fields
  role: {
    type: String,
    required: [true, 'Role is required'],
    enum: {
      values: ['donor', 'ngo'],
      message: 'Role must be either "donor" or "ngo"'
    }
  },

  // Organization name - required only for NGO users
  organizationName: {
    type: String,
    required: function() {
      return this.role === 'ngo';
    },
    trim: true,
    minlength: [2, 'Organization name must be at least 2 characters long'],
    maxlength: [200, 'Organization name cannot exceed 200 characters'],
    validate: {
      validator: function(value) {
        // If role is 'ngo', organizationName is required
        // If role is 'donor', organizationName should be empty or undefined
        if (this.role === 'ngo') {
          return value && value.trim().length > 0;
        } else {
          return !value || value.trim().length === 0;
        }
      },
      message: function(props) {
        if (this.role === 'ngo') {
          return 'Organization name is required for NGO users';
        } else {
          return 'Organization name should not be provided for donor users';
        }
      }
    }
  },

  // Password reset fields
  resetPasswordToken: {
    type: String,
    default: undefined
  },

  resetPasswordExpires: {
    type: Date,
    default: undefined
  },

  // OTP-based password reset fields
  resetPasswordOTP: {
    type: String,
    default: undefined
  },

  resetPasswordOTPExpires: {
    type: Date,
    default: undefined
  }
}, {
  // Automatic timestamps
  timestamps: true,
  
  // JSON transform to exclude password from API responses
  toJSON: {
    transform: function(doc, ret) {
      delete ret.password;
      return ret;
    }
  },

  // Object transform to exclude password
  toObject: {
    transform: function(doc, ret) {
      delete ret.password;
      return ret;
    }
  }
});

// Create indexes for optimization
userSchema.index({ role: 1 });
userSchema.index({ createdAt: -1 });

/**
 * Pre-save middleware to hash password before saving
 * Only hashes if password is new or modified
 */
userSchema.pre('save', async function(next) {
  // Only hash the password if it has been modified (or is new)
  if (!this.isModified('password')) {
    return next();
  }

  try {
    // Generate salt with 10 rounds
    const saltRounds = 10;
    const salt = await bcrypt.genSalt(saltRounds);
    
    // Hash the password with the salt
    this.password = await bcrypt.hash(this.password, salt);
    
    next();
  } catch (error) {
    next(error);
  }
});

/**
 * Instance method to compare candidate password with hashed password
 * @param {string} candidatePassword - The plain text password to check
 * @returns {boolean} - True if password matches, false otherwise
 */
userSchema.methods.comparePassword = async function(candidatePassword) {
  try {
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    throw new Error('Password comparison failed');
  }
};

/**
 * Static method to find user by email (case insensitive)
 * @param {string} email - Email address to search for
 * @returns {Object|null} - User document or null if not found
 */
userSchema.statics.findByEmail = function(email) {
  return this.findOne({ email: email.toLowerCase() });
};

/**
 * Static method to find users by role
 * @param {string} role - Role to filter by ('donor' or 'ngo')
 * @returns {Array} - Array of user documents
 */
userSchema.statics.findByRole = function(role) {
  return this.find({ role });
};

/**
 * Virtual field to get user's display name
 * For NGOs, includes organization name
 * For donors, just returns the name
 */
userSchema.virtual('displayName').get(function() {
  if (this.role === 'ngo' && this.organizationName) {
    return `${this.name} (${this.organizationName})`;
  }
  return this.name;
});

// Ensure virtual fields are included when converting to JSON
userSchema.set('toJSON', { virtuals: true });
userSchema.set('toObject', { virtuals: true });

// Create and export the User model
const User = mongoose.model('User', userSchema);

export default User;