/**
 * Role-based Access Control Middleware
 * 
 * Ensures users have the required role(s) to access specific routes.
 * Works in conjunction with authentication middleware.
 */

/**
 * Require specific role(s) to access route
 * @param {Array|String} allowedRoles - Role(s) that can access this route
 * @returns {Function} Express middleware function
 */
export const requireRole = (allowedRoles) => {
  // Normalize to array
  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
  
  return (req, res, next) => {
    try {
      // Check if user is authenticated (should be set by auth middleware)
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required'
        });
      }

      // Check if user has required role
      if (!req.user.role || !roles.includes(req.user.role)) {
        return res.status(403).json({
          success: false,
          message: `Access denied. Required role(s): ${roles.join(', ')}. Your role: ${req.user.role || 'none'}`
        });
      }

      // User has required role, proceed
      next();
    } catch (error) {
      console.error('Role middleware error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error during role validation'
      });
    }
  };
};

/**
 * Check if user is a donor
 */
export const requireDonor = requireRole(['donor']);

/**
 * Check if user is an NGO
 */
export const requireNGO = requireRole(['ngo']);

/**
 * Check if user is either donor or NGO
 */
export const requireDonorOrNGO = requireRole(['donor', 'ngo']);

/**
 * Check if user is admin (if you add admin role later)
 */
export const requireAdmin = requireRole(['admin']);

export default {
  requireRole,
  requireDonor,
  requireNGO,
  requireDonorOrNGO,
  requireAdmin
};