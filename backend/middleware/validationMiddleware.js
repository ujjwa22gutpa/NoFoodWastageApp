import { FOOD_TYPES, VALIDATION_RULES } from '../config/businessRules.js';

/**
 * Validation Middleware for Food Connect Platform
 * 
 * Provides comprehensive validation for API requests including:
 * - Donation creation and updates
 * - Input sanitization
 * - Business rule validation
 */

/**
 * Validate donation creation/update data
 */
export const validateDonation = (req, res, next) => {
  try {
    const {
      foodType,
      quantity,
      expiryDateTime,
      location,
      description = '',
      notes = ''
    } = req.body;

    const errors = [];

    // Validate food type (if provided)
    if (foodType && !Object.values(FOOD_TYPES).includes(foodType)) {
      errors.push(`Invalid food type. Must be one of: ${Object.values(FOOD_TYPES).join(', ')}`);
    }

    // Validate quantity (if provided)
    if (quantity !== undefined) {
      if (typeof quantity !== 'string') {
        errors.push('Quantity must be a string');
      } else {
        const trimmedQuantity = quantity.trim();
        if (trimmedQuantity.length < VALIDATION_RULES.DONATION.MIN_QUANTITY_LENGTH) {
          errors.push(`Quantity must be at least ${VALIDATION_RULES.DONATION.MIN_QUANTITY_LENGTH} character(s)`);
        }
        if (trimmedQuantity.length > VALIDATION_RULES.DONATION.MAX_QUANTITY_LENGTH) {
          errors.push(`Quantity must not exceed ${VALIDATION_RULES.DONATION.MAX_QUANTITY_LENGTH} characters`);
        }
      }
    }

    // Validate expiry date (if provided)
    if (expiryDateTime !== undefined) {
      const expiryDate = new Date(expiryDateTime);
      if (isNaN(expiryDate.getTime())) {
        errors.push('Invalid expiry date format');
      } else if (req.method === 'POST' && expiryDate <= new Date()) {
        // Only check future date for new donations
        errors.push('Expiry date must be in the future');
      }
    }

    // Validate location (if provided)
    if (location !== undefined) {
      if (typeof location !== 'object') {
        errors.push('Location must be an object');
      } else {
        // Validate address
        if (location.address !== undefined) {
          if (typeof location.address !== 'string') {
            errors.push('Location address must be a string');
          } else {
            const trimmedAddress = location.address.trim();
            if (trimmedAddress.length < VALIDATION_RULES.DONATION.MIN_LOCATION_LENGTH) {
              errors.push(`Location address must be at least ${VALIDATION_RULES.DONATION.MIN_LOCATION_LENGTH} characters`);
            }
            if (trimmedAddress.length > VALIDATION_RULES.DONATION.MAX_LOCATION_LENGTH) {
              errors.push(`Location address must not exceed ${VALIDATION_RULES.DONATION.MAX_LOCATION_LENGTH} characters`);
            }
          }
        }

        // Validate coordinates (if provided)
        if (location.coordinates !== undefined) {
          if (typeof location.coordinates !== 'object') {
            errors.push('Location coordinates must be an object');
          } else {
            const { lat, lng } = location.coordinates;
            
            if (lat !== undefined) {
              if (typeof lat !== 'number' || lat < -90 || lat > 90) {
                errors.push('Latitude must be a number between -90 and 90');
              }
            }
            
            if (lng !== undefined) {
              if (typeof lng !== 'number' || lng < -180 || lng > 180) {
                errors.push('Longitude must be a number between -180 and 180');
              }
            }
          }
        }
      }
    }

    // Validate description (if provided)
    if (description !== undefined) {
      if (typeof description !== 'string') {
        errors.push('Description must be a string');
      } else if (description.length > VALIDATION_RULES.DONATION.MAX_DESCRIPTION_LENGTH) {
        errors.push(`Description must not exceed ${VALIDATION_RULES.DONATION.MAX_DESCRIPTION_LENGTH} characters`);
      }
    }

    // Validate notes (if provided)
    if (notes !== undefined) {
      if (typeof notes !== 'string') {
        errors.push('Notes must be a string');
      } else if (notes.length > VALIDATION_RULES.DONATION.MAX_NOTES_LENGTH) {
        errors.push(`Notes must not exceed ${VALIDATION_RULES.DONATION.MAX_NOTES_LENGTH} characters`);
      }
    }

    // Check for validation errors
    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }

    // Sanitize string inputs
    if (quantity) req.body.quantity = quantity.trim();
    if (description) req.body.description = description.trim();
    if (notes) req.body.notes = notes.trim();
    if (location?.address) req.body.location.address = location.address.trim();
    if (location?.city) req.body.location.city = location.city.trim();
    if (location?.region) req.body.location.region = location.region.trim();

    next();
  } catch (error) {
    console.error('Validation middleware error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error during validation'
    });
  }
};

/**
 * Validate MongoDB ObjectId format
 */
export const validateObjectId = (paramName) => {
  return (req, res, next) => {
    const id = req.params[paramName];
    
    if (!id || !id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: `Invalid ${paramName} format. Must be a valid MongoDB ObjectId`
      });
    }
    
    next();
  };
};

/**
 * Validate pagination parameters
 */
export const validatePagination = (req, res, next) => {
  try {
    const { limit, page } = req.query;

    // Validate limit
    if (limit !== undefined) {
      const limitNum = parseInt(limit);
      if (isNaN(limitNum) || limitNum < 1 || limitNum > 100) {
        return res.status(400).json({
          success: false,
          message: 'Limit must be a number between 1 and 100'
        });
      }
    }

    // Validate page
    if (page !== undefined) {
      const pageNum = parseInt(page);
      if (isNaN(pageNum) || pageNum < 1) {
        return res.status(400).json({
          success: false,
          message: 'Page must be a number greater than 0'
        });
      }
    }

    next();
  } catch (error) {
    console.error('Pagination validation error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error during pagination validation'
    });
  }
};

/**
 * Sanitize and validate query parameters
 */
export const validateQueryParams = (allowedParams) => {
  return (req, res, next) => {
    try {
      const queryKeys = Object.keys(req.query);
      const invalidParams = queryKeys.filter(key => !allowedParams.includes(key));

      if (invalidParams.length > 0) {
        return res.status(400).json({
          success: false,
          message: `Invalid query parameters: ${invalidParams.join(', ')}`,
          allowedParams
        });
      }

      next();
    } catch (error) {
      console.error('Query parameter validation error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error during query validation'
      });
    }
  };
};

export default {
  validateDonation,
  validateObjectId,
  validatePagination,
  validateQueryParams
};