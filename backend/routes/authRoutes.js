import express from 'express';
import { 
  register, 
  login, 
  getProfile, 
  logout, 
  refreshToken,
  forgotPassword,
  resetPassword,
  requestPasswordResetOTP,
  resetPasswordWithOTP,
  checkOTPStatus
} from '../controllers/authController.js';
import { auth, optionalAuth } from '../middleware/auth.js';

/**
 * Authentication Routes for FoodConnect
 * 
 * Handles all authentication-related endpoints:
 * - User registration (donor/NGO)
 * - User login
 * - Profile management
 * - Logout
 * - Token refresh
 */

const router = express.Router();

/**
 * @route   POST /auth/register
 * @desc    Register new user (donor or NGO)
 * @access  Public
 * @body    { name, email, password, role, organizationName? }
 */
router.route("/register").post(register);

/**
 * @route   POST /auth/login  
 * @desc    Login user and get JWT token
 * @access  Public
 * @body    { email, password, role? }
 */
router.post('/login', login);

/**
 * @route   GET /auth/profile
 * @desc    Get current user profile
 * @access  Private (requires JWT token)
 * @headers Authorization: Bearer <token>
 */
router.get('/profile', auth, getProfile);

/**
 * @route   POST /auth/logout
 * @desc    Logout user (stateless - frontend removes token)
 * @access  Public (optional authentication)
 * @headers Authorization: Bearer <token> (optional)
 */
router.post('/logout', optionalAuth, logout);

/**
 * @route   POST /auth/refresh
 * @desc    Refresh JWT token
 * @access  Private (requires JWT token)
 * @headers Authorization: Bearer <token>
 */
router.post('/refresh', auth, refreshToken);

/**
 * @route   POST /auth/forgot-password
 * @desc    Send password reset email
 * @access  Public
 * @body    { email }
 */
router.post('/forgot-password', forgotPassword);

/**
 * @route   POST /auth/reset-password
 * @desc    Reset password using token
 * @access  Public
 * @body    { token, newPassword }
 */
router.post('/reset-password', resetPassword);

/**
 * @route   POST /auth/request-password-reset-otp
 * @desc    Request password reset OTP via email
 * @access  Public
 * @body    { email }
 */
router.post('/request-password-reset-otp', requestPasswordResetOTP);

/**
 * @route   POST /auth/reset-password-otp
 * @desc    Reset password using OTP
 * @access  Public
 * @body    { email, otp, newPassword }
 */
router.post('/reset-password-otp', resetPasswordWithOTP);

/**
 * @route   POST /auth/check-otp-status
 * @desc    Check OTP status and remaining time
 * @access  Public
 * @body    { email }
 */
router.post('/check-otp-status', checkOTPStatus);

export default router;