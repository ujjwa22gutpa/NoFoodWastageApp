import express from 'express';
import donationController from '../controllers/donationController.js';
const {
  getDonations,
  getDonationById,
  createDonation,
  updateDonation,
  cancelDonation,
  getDonorProfile
} = donationController;
import authMiddleware from '../middleware/auth.js';
const { auth } = authMiddleware;
import { requireRole } from '../middleware/roleMiddleware.js';
import { validateDonation } from '../middleware/validationMiddleware.js';
import { rateLimitMiddleware } from '../middleware/rateLimitMiddleware.js';

/**
 * Donation Routes for Food Connect Platform
 * 
 * All routes require authentication and donor role.
 * Includes proper validation, rate limiting, and error handling.
 * 
 * Routes:
 * - GET /api/donations - Get donor's donations with filtering
 * - GET /api/donations/:id - Get single donation details
 * - POST /api/donations - Create new donation
 * - PUT /api/donations/:id - Update existing donation
 * - DELETE /api/donations/:id - Cancel donation
 * - GET /api/donor/profile - Get donor profile with stats
 */

const router = express.Router();

// === DONATION MANAGEMENT ROUTES ===

/**
 * GET /api/donations
 * Get donor's donations with filtering and pagination
 * 
 * Query Parameters:
 * - status: Filter by donation status (optional)
 * - limit: Number of results (1-100, default: 20)
 * - page: Page number (default: 1)
 * - sortBy: Sort field (default: createdAt)
 * - sortOrder: Sort order (asc/desc, default: desc)
 */
router.get('/donations', 
  auth,
  requireRole(['donor']),
  rateLimitMiddleware({ windowMs: 60000, max: 100 }), // 100 requests per minute
  getDonations
);

/**
 * GET /api/donations/:id
 * Get single donation by ID
 * 
 * Parameters:
 * - id: Donation ID (MongoDB ObjectId)
 */
router.get('/donations/:id',
  auth,
  requireRole(['donor']),
  rateLimitMiddleware({ windowMs: 60000, max: 200 }), // 200 requests per minute
  getDonationById
);

/**
 * POST /api/donations
 * Create new donation
 * 
 * Body:
 * - foodType: Type of food (required)
 * - quantity: Quantity description (required)
 * - expiryDateTime: When food expires (required)
 * - location: Pickup location object (required)
 * - description: Optional description
 * - notes: Optional notes
 */
router.post('/donations',
  auth,
  requireRole(['donor']),
  rateLimitMiddleware({ windowMs: 60000, max: 10 }), // 10 donations per minute
  validateDonation,
  createDonation
);

/**
 * PUT /api/donations/:id
 * Update existing donation
 * 
 * Parameters:
 * - id: Donation ID (MongoDB ObjectId)
 * 
 * Body: Same as POST (all fields optional)
 * Note: Can only update donations in Pending or Accepted status
 */
router.put('/donations/:id',
  auth,
  requireRole(['donor']),
  rateLimitMiddleware({ windowMs: 60000, max: 20 }), // 20 updates per minute
  validateDonation,
  updateDonation
);

/**
 * DELETE /api/donations/:id
 * Cancel donation
 * 
 * Parameters:
 * - id: Donation ID (MongoDB ObjectId)
 * 
 * Body:
 * - reason: Cancellation reason (optional)
 */
router.delete('/donations/:id',
  auth,
  requireRole(['donor']),
  rateLimitMiddleware({ windowMs: 60000, max: 10 }), // 10 cancellations per minute
  cancelDonation
);

// === DONOR PROFILE ROUTES ===

/**
 * GET /api/donor/profile
 * Get donor profile with statistics and recent donations
 * 
 * Returns:
 * - User profile information
 * - Monthly and lifetime statistics
 * - Recent donations (last 5)
 */
router.get('/donor/profile',
  auth,
  requireRole(['donor']),
  rateLimitMiddleware({ windowMs: 60000, max: 60 }), // 60 requests per minute
  getDonorProfile
);

// === ERROR HANDLING ===

// Handle 404 for unmatched routes
router.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
    availableRoutes: [
      'GET /api/donations',
      'GET /api/donations/:id',
      'POST /api/donations',
      'PUT /api/donations/:id',
      'DELETE /api/donations/:id',
      'GET /api/donor/profile'
    ]
  });
});

export default router;