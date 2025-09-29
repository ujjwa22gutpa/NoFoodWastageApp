import crypto from 'crypto';

/**
 * OTP (One-Time Password) Utilities for FoodConnect
 * 
 * Provides secure OTP generation and validation for password reset functionality.
 * Uses crypto module for random OTP generation with configurable expiry times.
 */

/**
 * Generate a secure numeric OTP
 * @param {number} length - Length of the OTP (default: 6)
 * @returns {string} Numeric OTP string
 */
export const generateOTP = (length = 6) => {
  try {
    // Validate length parameter
    if (!Number.isInteger(length) || length < 4 || length > 8) {
      throw new Error('OTP length must be an integer between 4 and 8');
    }

    // Generate secure random OTP using crypto
    let otp = '';
    for (let i = 0; i < length; i++) {
      // Use crypto.randomInt for cryptographically secure random numbers
      otp += crypto.randomInt(0, 10).toString();
    }

    console.log('🔑 OTP generated successfully:', {
      length: otp.length,
      timestamp: new Date().toISOString()
    });

    return otp;

  } catch (error) {
    console.error('❌ Error generating OTP:', error);
    throw new Error(`Failed to generate OTP: ${error.message}`);
  }
};

/**
 * Generate OTP expiry date (default: 10 minutes from now)
 * @param {number} minutes - Minutes until expiry (default: 10)
 * @returns {Date} Expiry date
 */
export const generateOTPExpiry = (minutes = 10) => {
  try {
    // Validate minutes parameter
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > 60) {
      throw new Error('Expiry minutes must be an integer between 1 and 60');
    }

    const expiryTime = new Date();
    expiryTime.setMinutes(expiryTime.getMinutes() + minutes);
    
    console.log('⏰ OTP expiry set:', {
      expiryMinutes: minutes,
      expiryTime: expiryTime.toISOString()
    });

    return expiryTime;

  } catch (error) {
    console.error('❌ Error generating OTP expiry:', error);
    throw new Error(`Failed to generate OTP expiry: ${error.message}`);
  }
};

/**
 * Check if an OTP has expired
 * @param {Date} expiryDate - OTP expiry date from database
 * @returns {boolean} True if OTP has expired
 */
export const isOTPExpired = (expiryDate) => {
  try {
    if (!expiryDate) {
      return true; // No expiry date means expired
    }
    
    const now = new Date();
    const expiry = new Date(expiryDate);
    
    const isExpired = now > expiry;
    
    if (isExpired) {
      console.log('⏰ OTP has expired:', {
        now: now.toISOString(),
        expiry: expiry.toISOString()
      });
    }

    return isExpired;

  } catch (error) {
    console.error('❌ Error checking OTP expiry:', error);
    return true; // Assume expired on error for security
  }
};

/**
 * Validate OTP code and check expiry
 * @param {string} providedOTP - OTP provided by user
 * @param {string} storedOTP - OTP stored in database
 * @param {Date} expiryDate - OTP expiry date
 * @returns {Object} Validation result
 */
export const validateOTP = (providedOTP, storedOTP, expiryDate) => {
  try {
    // Check if OTP is provided
    if (!providedOTP || !storedOTP) {
      return {
        valid: false,
        reason: 'OTP not provided or not found',
        errorCode: 'MISSING_OTP'
      };
    }

    // Normalize OTPs (remove spaces, convert to string)
    const normalizedProvided = providedOTP.toString().replace(/\s/g, '');
    const normalizedStored = storedOTP.toString().replace(/\s/g, '');

    // Check if OTP has expired
    if (isOTPExpired(expiryDate)) {
      return {
        valid: false,
        reason: 'OTP has expired',
        errorCode: 'EXPIRED_OTP'
      };
    }

    // Check if OTP matches
    if (normalizedProvided !== normalizedStored) {
      console.log('❌ OTP mismatch:', {
        providedLength: normalizedProvided.length,
        storedLength: normalizedStored.length,
        timestamp: new Date().toISOString()
      });
      
      return {
        valid: false,
        reason: 'Invalid OTP code',
        errorCode: 'INVALID_OTP'
      };
    }

    console.log('✅ OTP validation successful:', {
      timestamp: new Date().toISOString()
    });

    return {
      valid: true,
      reason: 'OTP is valid',
      errorCode: null
    };

  } catch (error) {
    console.error('❌ Error validating OTP:', error);
    return {
      valid: false,
      reason: 'OTP validation error',
      errorCode: 'VALIDATION_ERROR'
    };
  }
};

/**
 * Generate a complete OTP package (OTP + expiry)
 * @param {number} otpLength - Length of OTP (default: 6)
 * @param {number} expiryMinutes - Minutes until expiry (default: 10)
 * @returns {Object} Object containing OTP and expiry date
 */
export const generateOTPPackage = (otpLength = 6, expiryMinutes = 10) => {
  try {
    const otp = generateOTP(otpLength);
    const expiryDate = generateOTPExpiry(expiryMinutes);

    console.log('📦 OTP package generated:', {
      otpLength: otp.length,
      expiryMinutes,
      expiryTime: expiryDate.toISOString()
    });

    return {
      otp,
      expiryDate
    };

  } catch (error) {
    console.error('❌ Error generating OTP package:', error);
    throw new Error(`Failed to generate OTP package: ${error.message}`);
  }
};

/**
 * Test the OTP utilities (for debugging and validation)
 */
export const testOTPUtilities = () => {
  try {
    console.log('🧪 Testing OTP utilities...\n');
    
    // Test 1: OTP generation
    console.log('📝 Test 1: OTP Generation');
    const otp = generateOTP(6);
    console.log(`✅ Generated OTP: ${otp} (length: ${otp.length})`);
    
    // Test 2: OTP expiry generation
    console.log('\n📝 Test 2: OTP Expiry Generation');
    const expiry = generateOTPExpiry(10);
    console.log(`✅ Generated expiry: ${expiry.toISOString()}`);
    
    // Test 3: OTP validation (valid case)
    console.log('\n📝 Test 3: OTP Validation (Valid)');
    const validation1 = validateOTP(otp, otp, expiry);
    console.log(`✅ Valid OTP test: ${validation1.valid ? 'PASSED' : 'FAILED'}`);
    console.log(`   Reason: ${validation1.reason}`);
    
    // Test 4: OTP validation (invalid case)
    console.log('\n📝 Test 4: OTP Validation (Invalid)');
    const validation2 = validateOTP('123456', otp, expiry);
    console.log(`✅ Invalid OTP test: ${!validation2.valid ? 'PASSED' : 'FAILED'}`);
    console.log(`   Reason: ${validation2.reason}`);
    
    // Test 5: OTP validation (expired case)
    console.log('\n📝 Test 5: OTP Validation (Expired)');
    const pastExpiry = new Date();
    pastExpiry.setMinutes(pastExpiry.getMinutes() - 1); // 1 minute ago
    const validation3 = validateOTP(otp, otp, pastExpiry);
    console.log(`✅ Expired OTP test: ${!validation3.valid ? 'PASSED' : 'FAILED'}`);
    console.log(`   Reason: ${validation3.reason}`);
    
    // Test 6: OTP package generation
    console.log('\n📝 Test 6: OTP Package Generation');
    const package1 = generateOTPPackage(6, 10);
    console.log(`✅ Package OTP: ${package1.otp}`);
    console.log(`✅ Package expiry: ${package1.expiryDate.toISOString()}`);
    
    // Test 7: Different OTP lengths
    console.log('\n📝 Test 7: Different OTP Lengths');
    const otp4 = generateOTP(4);
    const otp8 = generateOTP(8);
    console.log(`✅ 4-digit OTP: ${otp4}`);
    console.log(`✅ 8-digit OTP: ${otp8}`);
    
    console.log('\n🎉 All OTP utility tests completed successfully!');
    
    return {
      success: true,
      testResults: {
        generation: true,
        expiry: true,
        validValidation: validation1.valid,
        invalidValidation: !validation2.valid,
        expiredValidation: !validation3.valid,
        packageGeneration: true,
        differentLengths: true
      }
    };

  } catch (error) {
    console.error('❌ OTP utility test failed:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Get remaining time for OTP expiry
 * @param {Date} expiryDate - OTP expiry date
 * @returns {Object} Time remaining information
 */
export const getOTPTimeRemaining = (expiryDate) => {
  try {
    if (!expiryDate) {
      return {
        expired: true,
        remainingSeconds: 0,
        remainingMinutes: 0
      };
    }

    const now = new Date();
    const expiry = new Date(expiryDate);
    const diffMs = expiry.getTime() - now.getTime();

    if (diffMs <= 0) {
      return {
        expired: true,
        remainingSeconds: 0,
        remainingMinutes: 0
      };
    }

    const remainingSeconds = Math.floor(diffMs / 1000);
    const remainingMinutes = Math.floor(remainingSeconds / 60);

    return {
      expired: false,
      remainingSeconds,
      remainingMinutes,
      formattedTime: `${Math.floor(remainingMinutes)}:${String(remainingSeconds % 60).padStart(2, '0')}`
    };

  } catch (error) {
    console.error('❌ Error calculating OTP time remaining:', error);
    return {
      expired: true,
      remainingSeconds: 0,
      remainingMinutes: 0,
      error: error.message
    };
  }
};