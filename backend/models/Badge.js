import mongoose from 'mongoose';

const badgeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  description: {
    type: String,
    required: true
  },
  icon: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['milestone', 'consistency', 'impact', 'special'],
    required: true
  },
  criteria: {
    type: {
      type: String,
      enum: ['donation_count', 'total_weight', 'total_meals', 'consecutive_days', 'category_donations', 'special_event'],
      required: true
    },
    value: {
      type: Number,
      required: true
    },
    additional: {
      category: String, // For category-specific badges
      timeframe: String // For time-based criteria
    }
  },
  rarity: {
    type: String,
    enum: ['common', 'uncommon', 'rare', 'epic', 'legendary'],
    default: 'common'
  },
  points: {
    type: Number,
    default: 10
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

export default mongoose.model('Badge', badgeSchema);