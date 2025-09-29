import Donation from '../models/Donation.js';
import User from '../models/User.js';
import { 
  DONATION_STATUS, 
  isValidStatusTransition,
  API_MESSAGES,
  TIME_CONSTANTS 
} from '../config/businessRules.js';
import { updateBadgeProgress } from './analytics/gamificationController.js';

/**
 * Donation Controllers for Food Connect Platform
 * 
 * Handles all donation-related operations including:
 * - Creating new donations
 * - Retrieving donation lists and details
 * - Updating donations (with status workflow validation)
 * - Cancelling donations
 * - Role-based access control
 */

/**
 * Get donor's donations with filtering and pagination
 * GET /api/donations
 * 
 * Query parameters:
 * - status: Filter by donation status
 * - limit: Number of results (default: 20, max: 100)
 * - page: Page number (default: 1)
 * - sortBy: Sort field (default: createdAt)
 * - sortOrder: Sort order (desc/asc, default: desc)
 */
export const getDonations = async (req, res) => {
  try {
    const {
      status = null,
      limit = 20,
      page = 1,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Validate and sanitize inputs
    const sanitizedLimit = Math.min(Math.max(parseInt(limit) || 20, 1), 100);
    const sanitizedPage = Math.max(parseInt(page) || 1, 1);
    const skip = (sanitizedPage - 1) * sanitizedLimit;
    const sortDirection = sortOrder.toLowerCase() === 'asc' ? 1 : -1;

    // Validate status filter
    if (status && !Object.values(DONATION_STATUS).includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status filter. Must be one of: ${Object.values(DONATION_STATUS).join(', ')}`
      });
    }

    // Build query options
    const queryOptions = {
      status,
      limit: sanitizedLimit,
      skip,
      sortBy,
      sortOrder: sortDirection
    };

    // Get donations for the authenticated donor
    const donations = await Donation.findByDonor(req.user._id, queryOptions);

    // Get total count for pagination
    const totalQuery = { donorId: req.user._id, isActive: true };
    if (status) totalQuery.status = status;
    const totalCount = await Donation.countDocuments(totalQuery);

    // Calculate pagination metadata
    const totalPages = Math.ceil(totalCount / sanitizedLimit);
    const hasNext = sanitizedPage < totalPages;
    const hasPrev = sanitizedPage > 1;

    res.status(200).json({
      success: true,
      message: 'Donations retrieved successfully',
      data: {
        donations,
        pagination: {
          currentPage: sanitizedPage,
          totalPages,
          totalCount,
          limit: sanitizedLimit,
          hasNext,
          hasPrev
        }
      }
    });

  } catch (error) {
    console.error('Get donations error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while retrieving donations'
    });
  }
};

/**
 * Get single donation by ID
 * GET /api/donations/:id
 */
export const getDonationById = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate donation ID format
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid donation ID format'
      });
    }

    const donation = await Donation.findById(id)
      .populate('donorId', 'name email')
      .populate('assignedNGO.ngoId', 'name organizationName email')
      .lean();

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: API_MESSAGES.ERROR.DONATION_NOT_FOUND
      });
    }

    // Check if user has access to this donation
    if (!donation.donorId._id.equals(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: API_MESSAGES.ERROR.UNAUTHORIZED_ACCESS
      });
    }

    res.status(200).json({
      success: true,
      message: 'Donation retrieved successfully',
      data: { donation }
    });

  } catch (error) {
    console.error('Get donation by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while retrieving donation'
    });
  }
};

/**
 * Create new donation
 * POST /api/donations
 */
export const createDonation = async (req, res) => {
  console.log('\n🔵 === DONATION CREATION REQUEST ===');
  console.log('📋 Request body:', JSON.stringify(req.body, null, 2));
  console.log('👤 User ID:', req.user?._id);
  console.log('📧 User email:', req.user?.email);
  console.log('🕐 Timestamp:', new Date().toISOString());
  
  try {
    const {
      foodType,
      quantity,
      expiryDateTime,
      location,
      description = '',
      notes = ''
    } = req.body;

    console.log('✅ Extracted fields:', {
      foodType,
      quantity,
      expiryDateTime,
      location,
      description,
      notes
    });

    // Validate required fields
    if (!foodType || !quantity || !expiryDateTime || !location?.address) {
      console.log('❌ Validation failed: Missing required fields');
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: foodType, quantity, expiryDateTime, location.address'
      });
    }

    // Validate expiry date
    const expiryDate = new Date(expiryDateTime);
    const now = new Date();
    const minExpiryTime = new Date(now.getTime() + (TIME_CONSTANTS.MIN_HOURS_BEFORE_EXPIRY * 60 * 60 * 1000));

    if (expiryDate <= minExpiryTime) {
      return res.status(400).json({
        success: false,
        message: `Expiry date must be at least ${TIME_CONSTANTS.MIN_HOURS_BEFORE_EXPIRY} hours in the future`
      });
    }

    // Create donation object
    const donationData = {
      donorId: req.user._id,
      foodType,
      quantity: quantity.trim(),
      expiryDateTime: expiryDate,
      location: {
        address: location.address.trim(),
        coordinates: location.coordinates || {},
        city: location.city?.trim() || '',
        region: location.region?.trim() || ''
      },
      description: description.trim(),
      notes: notes.trim(),
      status: DONATION_STATUS.PENDING
    };

    // Create and save donation
    const donation = new Donation(donationData);
    await donation.save();

    // Populate donor information for response
    await donation.populate('donorId', 'name email');

    // Update badge progress for gamification
    try {
      const badgeUpdates = await updateBadgeProgress(req.user._id, donation);
      if (badgeUpdates.length > 0) {
        console.log(`🏆 Badge progress updated for user ${req.user.email}: ${badgeUpdates.length} badge(s) affected`);
      }
    } catch (badgeError) {
      console.error('Badge update error (non-critical):', badgeError);
      // Continue execution - badge updates are non-critical
    }

    console.log(`✅ New donation created by ${req.user.email}: ${donation._id}`);

    res.status(201).json({
      success: true,
      message: API_MESSAGES.SUCCESS.DONATION_CREATED,
      data: { donation }
    });

  } catch (error) {
    console.error('Create donation error:', error);

    // Handle validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validationErrors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Internal server error while creating donation'
    });
  }
};

/**
 * Update donation
 * PUT /api/donations/:id
 */
export const updateDonation = async (req, res) => {
  try {
    console.log('🔄 Update donation request received');
    console.log('Request params:', req.params);
    console.log('Request body:', JSON.stringify(req.body, null, 2));
    console.log('User:', req.user?.email);

    const { id } = req.params;
    const {
      foodType,
      quantity,
      expiryDateTime,
      location,
      description,
      notes
    } = req.body;

    // Validate donation ID format
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid donation ID format'
      });
    }

    // Find donation
    const donation = await Donation.findById(id);
    if (!donation) {
      return res.status(404).json({
        success: false,
        message: API_MESSAGES.ERROR.DONATION_NOT_FOUND
      });
    }

    // Check if user can edit this donation
    if (!donation.canBeEditedBy(req.user._id, req.user.role)) {
      if (!donation.donorId.equals(req.user._id)) {
        return res.status(403).json({
          success: false,
          message: API_MESSAGES.ERROR.UNAUTHORIZED_ACCESS
        });
      } else {
        return res.status(400).json({
          success: false,
          message: API_MESSAGES.ERROR.DONATION_NOT_EDITABLE
        });
      }
    }

    // Validate expiry date if provided
    if (expiryDateTime) {
      const expiryDate = new Date(expiryDateTime);
      const now = new Date();
      const minExpiryTime = new Date(now.getTime() + (TIME_CONSTANTS.MIN_HOURS_BEFORE_EXPIRY * 60 * 60 * 1000));

      if (expiryDate <= minExpiryTime) {
        return res.status(400).json({
          success: false,
          message: `Expiry date must be at least ${TIME_CONSTANTS.MIN_HOURS_BEFORE_EXPIRY} hours in the future`
        });
      }
    }

    // Update fields
    const updateFields = {};
    if (foodType) updateFields.foodType = foodType;
    if (quantity) updateFields.quantity = quantity.trim();
    if (expiryDateTime) updateFields.expiryDateTime = new Date(expiryDateTime);
    if (description !== undefined) updateFields.description = description.trim();
    if (notes !== undefined) updateFields.notes = notes.trim();

    // Update location if provided
    if (location) {
      updateFields.location = {
        ...donation.location,
        ...(location.address && { address: location.address.trim() }),
        ...(location.coordinates && { coordinates: location.coordinates }),
        ...(location.city && { city: location.city.trim() }),
        ...(location.region && { region: location.region.trim() })
      };
    }

    // Apply updates
    Object.assign(donation, updateFields);
    await donation.save();

    // Populate for response
    await donation.populate('donorId', 'name email');
    await donation.populate('assignedNGO.ngoId', 'name organizationName email');

    console.log(`✅ Donation updated by ${req.user.email}: ${donation._id}`);

    res.status(200).json({
      success: true,
      message: API_MESSAGES.SUCCESS.DONATION_UPDATED,
      data: { donation }
    });

  } catch (error) {
    console.error('Update donation error:', error);

    // Handle validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validationErrors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Internal server error while updating donation'
    });
  }
};

/**
 * Cancel donation
 * DELETE /api/donations/:id
 */
export const cancelDonation = async (req, res) => {
  try {
  const { id } = req.params;
  const reason = req.body && typeof req.body === 'object' && 'reason' in req.body ? req.body.reason : '';

    console.log('--- Cancel Donation Debug ---');
    console.log('Donation ID:', id);
    console.log('User:', req.user?._id, req.user?.email);
    console.log('Reason:', reason);

    // Validate donation ID format
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      console.error('Invalid donation ID format:', id);
      return res.status(400).json({
        success: false,
        message: 'Invalid donation ID format'
      });
    }

    // Find donation
    const donation = await Donation.findById(id);
    if (!donation) {
      console.error('Donation not found for ID:', id);
      return res.status(404).json({
        success: false,
        message: API_MESSAGES.ERROR.DONATION_NOT_FOUND
      });
    }

    // Check authorization
    if (!donation.donorId.equals(req.user._id)) {
      console.error('Unauthorized access. Donation donorId:', donation.donorId, 'User:', req.user._id);
      return res.status(403).json({
        success: false,
        message: API_MESSAGES.ERROR.UNAUTHORIZED_ACCESS
      });
    }

    // Check if donation can be cancelled
    if (![DONATION_STATUS.PENDING, DONATION_STATUS.ACCEPTED, DONATION_STATUS.PICKED_UP].includes(donation.status)) {
      console.error('Donation cannot be cancelled. Current status:', donation.status);
      return res.status(400).json({
        success: false,
        message: 'Donation cannot be cancelled in current status'
      });
    }

    // Cancel the donation
    donation.completionData.cancellationReason = reason.trim();
    try {
      await donation.updateStatus(
        DONATION_STATUS.CANCELLED,
        { userId: req.user._id, userType: 'donor' },
        `Cancelled by donor: ${reason || 'No reason provided'}`
      );
    } catch (updateError) {
      console.error('Error updating donation status:', updateError);
      throw updateError;
    }

    console.log(`✅ Donation cancelled by ${req.user.email}: ${donation._id}`);

    res.status(200).json({
      success: true,
      message: API_MESSAGES.SUCCESS.DONATION_CANCELLED,
      data: { 
        donationId: donation._id,
        status: donation.status,
        cancelledAt: donation.completionData.cancelledAt
      }
    });

  } catch (error) {
    console.error('Cancel donation error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while cancelling donation',
      error: error?.message || error
    });
  }
};

/**
 * Get donor profile with donation summary
 * GET /api/donor/profile
 */
export const getDonorProfile = async (req, res) => {
  try {
    const userId = req.user._id;

    // Get basic user profile
    const user = await User.findById(userId).select('-password -resetPasswordToken -resetPasswordExpires -resetPasswordOTP -resetPasswordOTPExpires');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found'
      });
    }

    // Get donation statistics
    const [monthlyStats, lifetimeStats] = await Promise.all([
      Donation.getStatsForDonor(userId, 'monthly'),
      Donation.getStatsForDonor(userId, 'all')
    ]);

    const monthlyData = monthlyStats[0] || {
      totalDonations: 0,
      totalMeals: 0,
      totalKg: 0,
      totalValue: 0,
      completedDonations: 0,
      activeDonations: 0
    };

    const lifetimeData = lifetimeStats[0] || {
      totalDonations: 0,
      totalMeals: 0,
      totalKg: 0,
      totalValue: 0,
      completedDonations: 0,
      activeDonations: 0
    };

    // Get recent donations
    const recentDonations = await Donation.findByDonor(userId, {
      limit: 5,
      sortBy: 'createdAt',
      sortOrder: -1
    });

    // Prepare response
    const profile = {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        organizationName: user.organizationName,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      },
      stats: {
        monthly: monthlyData,
        lifetime: lifetimeData
      },
      recentDonations
    };

    res.status(200).json({
      success: true,
      message: 'Donor profile retrieved successfully',
      data: profile
    });

  } catch (error) {
    console.error('Get donor profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while retrieving profile'
    });
  }
};

export default {
  getDonations,
  getDonationById,
  createDonation,
  updateDonation,
  cancelDonation,
  getDonorProfile
};