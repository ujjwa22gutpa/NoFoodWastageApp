import nodemailer from 'nodemailer';

/**
 * Email Service for FoodConnect
 * 
 * Handles sending various types of emails including:
 * - Password reset emails
 * - Email verification (Phase 2)
 * - General notifications
 */

/**
 * Create nodemailer transporter with environment configuration
 */
const createTransporter = () => {
  // Use environment variables for email configuration
  const config = {
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  };

  return nodemailer.createTransport(config);
};

/**
 * Send email verification email
 * @param {string} email - Recipient email address
 * @param {string} verificationToken - Email verification token
 * @param {string} userName - User's name for personalization
 */
export const sendEmailVerificationEmail = async (email, verificationToken, userName) => {
  try {
    const transporter = createTransporter();
    
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const verificationUrl = `${frontendUrl}/verify-email?token=${verificationToken}`;

    const mailOptions = {
      from: {
        name: 'FoodConnect',
        address: process.env.EMAIL_USER
      },
      to: email,
      subject: 'Verify Your Email Address - FoodConnect',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Email Verification - FoodConnect</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #4CAF50; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 5px 5px; }
            .button { display: inline-block; background: #4CAF50; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .info { background: #e7f3ff; border: 1px solid #b8daff; color: #004085; padding: 15px; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>✉️ Verify Your Email</h1>
            </div>
            <div class="content">
              <h2>Welcome to FoodConnect, ${userName}!</h2>
              
              <p>Thank you for registering with FoodConnect. To complete your account setup and start making a difference in food redistribution, please verify your email address.</p>
              
              <p>Click the button below to verify your email:</p>
              
              <div style="text-align: center;">
                <a href="${verificationUrl}" class="button">Verify My Email</a>
              </div>
              
              <p>Or copy and paste this link into your browser:</p>
              <p style="word-break: break-all; background: #f0f0f0; padding: 10px; border-radius: 3px;">
                ${verificationUrl}
              </p>
              
              <div class="info">
                ℹ️ <strong>Important Information:</strong><br>
                • This verification link will expire in 24 hours<br>
                • You must verify your email before you can log in<br>
                • If you didn't create this account, please ignore this email
              </div>
              
              <p><strong>What happens after verification?</strong></p>
              <ul>
                <li>✅ Your account will be fully activated</li>
                <li>🔐 You can log in to your FoodConnect account</li>
                <li>🚀 Start connecting surplus food with those in need</li>
              </ul>
              
              <p>If you're having trouble with the button above, you can also verify by:</p>
              <ol>
                <li>Going to the FoodConnect login page</li>
                <li>Clicking "Resend Verification Email"</li>
                <li>Entering this token: <code>${verificationToken.substring(0, 16)}...</code></li>
              </ol>
              
              <p>Welcome to the FoodConnect community!<br>Together, we're making food waste history.</p>
              
              <p>Best regards,<br>The FoodConnect Team</p>
            </div>
            <div class="footer">
              <p>This email was sent by FoodConnect. If you have questions, please contact our support team.</p>
              <p>© 2025 FoodConnect. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        Email Verification - FoodConnect
        
        Welcome to FoodConnect, ${userName}!
        
        Thank you for registering with FoodConnect. To complete your account setup, please verify your email address.
        
        To verify your email, visit this link:
        ${verificationUrl}
        
        This link will expire in 24 hours.
        
        If you didn't create this account, please ignore this email.
        
        Welcome to the FoodConnect community!
        The FoodConnect Team
      `
    };

    const result = await transporter.sendMail(mailOptions);
    
    console.log('✅ Email verification email sent successfully:', {
      messageId: result.messageId,
      to: email,
      verificationToken: verificationToken.substring(0, 8) + '...' // Log partial token for debugging
    });

    return {
      success: true,
      messageId: result.messageId
    };

  } catch (error) {
    console.error('❌ Failed to send email verification email:', error);
    
    throw new Error(`Failed to send email verification email: ${error.message}`);
  }
};

/**
 * Send password reset email
 * @param {string} email - Recipient email address
 * @param {string} resetToken - Password reset token
 * @param {string} userName - User's name for personalization
 */
export const sendPasswordResetEmail = async (email, resetToken, userName) => {
  try {
    const transporter = createTransporter();
    
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const resetUrl = `${frontendUrl}/reset-password?token=${resetToken}`;

    const mailOptions = {
      from: {
        name: 'FoodConnect',
        address: process.env.EMAIL_USER
      },
      to: email,
      subject: 'Password Reset Request - FoodConnect',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Password Reset - FoodConnect</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #4CAF50; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 5px 5px; }
            .button { display: inline-block; background: #4CAF50; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .warning { background: #fff3cd; border: 1px solid #ffeaa7; color: #856404; padding: 15px; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🔒 Password Reset Request</h1>
            </div>
            <div class="content">
              <h2>Hello ${userName},</h2>
              
              <p>We received a request to reset your password for your FoodConnect account.</p>
              
              <p>Click the button below to reset your password:</p>
              
              <div style="text-align: center;">
                <a href="${resetUrl}" class="button">Reset My Password</a>
              </div>
              
              <p>Or copy and paste this link into your browser:</p>
              <p style="word-break: break-all; background: #f0f0f0; padding: 10px; border-radius: 3px;">
                ${resetUrl}
              </p>
              
              <div class="warning">
                ⚠️ <strong>Security Notice:</strong><br>
                • This link will expire in 30 minutes<br>
                • If you didn't request this reset, please ignore this email<br>
                • Never share this link with anyone
              </div>
              
              <p>If you're having trouble with the button above, you can also reset your password by:</p>
              <ol>
                <li>Going to the FoodConnect login page</li>
                <li>Clicking "Forgot Password"</li>
                <li>Entering this token: <code>${resetToken}</code></li>
              </ol>
              
              <p>Best regards,<br>The FoodConnect Team</p>
            </div>
            <div class="footer">
              <p>This email was sent by FoodConnect. If you have questions, please contact our support team.</p>
              <p>© 2025 FoodConnect. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        Password Reset Request - FoodConnect
        
        Hello ${userName},
        
        We received a request to reset your password for your FoodConnect account.
        
        To reset your password, visit this link:
        ${resetUrl}
        
        This link will expire in 30 minutes.
        
        If you didn't request this password reset, please ignore this email.
        
        Best regards,
        The FoodConnect Team
      `
    };

    const result = await transporter.sendMail(mailOptions);
    
    console.log('✅ Password reset email sent successfully:', {
      messageId: result.messageId,
      to: email,
      resetToken: resetToken.substring(0, 8) + '...' // Log partial token for debugging
    });

    return {
      success: true,
      messageId: result.messageId
    };

  } catch (error) {
    console.error('❌ Failed to send password reset email:', error);
    
    throw new Error(`Failed to send password reset email: ${error.message}`);
  }
};

/**
 * Send password reset OTP email
 * @param {string} email - Recipient email address
 * @param {string} otp - 6-digit OTP code
 * @param {string} userName - User's name for personalization
 * @param {number} expiryMinutes - OTP expiry time in minutes (default: 10)
 */
export const sendPasswordResetOTP = async (email, otp, userName, expiryMinutes = 10) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: {
        name: 'FoodConnect',
        address: process.env.EMAIL_USER
      },
      to: email,
      subject: 'Password Reset OTP - FoodConnect',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Password Reset OTP - FoodConnect</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #4CAF50; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 5px 5px; }
            .otp-box { background: #ffffff; border: 2px solid #4CAF50; border-radius: 10px; padding: 30px; text-align: center; margin: 25px 0; }
            .otp-code { font-size: 36px; font-weight: bold; color: #4CAF50; letter-spacing: 8px; font-family: 'Courier New', monospace; margin: 15px 0; }
            .warning { background: #fff3cd; border: 1px solid #ffeaa7; color: #856404; padding: 15px; border-radius: 5px; margin: 20px 0; }
            .info { background: #e7f3ff; border: 1px solid #b8daff; color: #004085; padding: 15px; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
            .highlight { background: #fffacd; padding: 2px 5px; border-radius: 3px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🔐 Password Reset OTP</h1>
            </div>
            <div class="content">
              <h2>Hello ${userName},</h2>
              
              <p>We received a request to reset your password for your FoodConnect account.</p>
              
              <p>Use the following <strong>One-Time Password (OTP)</strong> to reset your password:</p>
              
              <div class="otp-box">
                <div style="color: #666; font-size: 14px; margin-bottom: 10px;">YOUR OTP CODE</div>
                <div class="otp-code">${otp}</div>
                <div style="color: #666; font-size: 12px; margin-top: 10px;">Enter this code in your FoodConnect app</div>
              </div>
              
              <div class="info">
                ℹ️ <strong>How to use this OTP:</strong><br>
                1. Go to the FoodConnect password reset page<br>
                2. Enter your email address<br>
                3. Enter the OTP code: <span class="highlight">${otp}</span><br>
                4. Set your new password
              </div>
              
              <div class="warning">
                ⚠️ <strong>Security Notice:</strong><br>
                • This OTP will expire in <strong>${expiryMinutes} minutes</strong><br>
                • If you didn't request this reset, please ignore this email<br>
                • Never share this OTP with anyone<br>
                • Use this OTP only once - it becomes invalid after use
              </div>
              
              <p><strong>Why OTP instead of a link?</strong></p>
              <ul>
                <li>✅ More secure - no clickable links</li>
                <li>✅ Works on any device - just type the code</li>
                <li>✅ Shorter expiry time for better security</li>
                <li>✅ Prevents email forwarding attacks</li>
              </ul>
              
              <p>If you're having trouble, you can request a new OTP by starting the password reset process again.</p>
              
              <p>Best regards,<br>The FoodConnect Team</p>
            </div>
            <div class="footer">
              <p>This email was sent by FoodConnect. If you have questions, please contact our support team.</p>
              <p>© 2025 FoodConnect. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        Password Reset OTP - FoodConnect
        
        Hello ${userName},
        
        We received a request to reset your password for your FoodConnect account.
        
        Your One-Time Password (OTP) for password reset is:
        
        ${otp}
        
        How to use this OTP:
        1. Go to the FoodConnect password reset page
        2. Enter your email address
        3. Enter the OTP code: ${otp}
        4. Set your new password
        
        IMPORTANT:
        • This OTP will expire in ${expiryMinutes} minutes
        • If you didn't request this reset, please ignore this email
        • Never share this OTP with anyone
        • Use this OTP only once
        
        Best regards,
        The FoodConnect Team
      `
    };

    const result = await transporter.sendMail(mailOptions);
    
    console.log('✅ Password reset OTP email sent successfully:', {
      messageId: result.messageId,
      to: email,
      otp: otp.substring(0, 2) + '****', // Log partial OTP for debugging
      expiryMinutes
    });

    return {
      success: true,
      messageId: result.messageId,
      otp: otp.substring(0, 2) + '****' // Return partial OTP for confirmation
    };

  } catch (error) {
    console.error('❌ Failed to send password reset OTP email:', error);
    
    throw new Error(`Failed to send password reset OTP email: ${error.message}`);
  }
};

/**
 * Test email configuration
 * @returns {Object} Configuration test result
 */
export const testEmailConfig = async () => {
  try {
    const transporter = createTransporter();
    await transporter.verify();
    
    console.log('✅ Email configuration is valid');
    return { success: true, message: 'Email configuration is valid' };
    
  } catch (error) {
    console.error('❌ Email configuration error:', error);
    return { success: false, message: error.message };
  }
};

/**
 * Send test email (for debugging)
 * @param {string} to - Recipient email
 */
export const sendTestEmail = async (to) => {
  try {
    const transporter = createTransporter();
    
    const mailOptions = {
      from: {
        name: 'FoodConnect Test',
        address: process.env.EMAIL_USER
      },
      to: to,
      subject: 'Test Email - FoodConnect',
      html: `
        <h2>🧪 Email Test Successful!</h2>
        <p>This is a test email from FoodConnect.</p>
        <p>If you received this, your email configuration is working correctly.</p>
        <p>Timestamp: ${new Date().toISOString()}</p>
      `,
      text: `Email Test Successful! This is a test email from FoodConnect. Timestamp: ${new Date().toISOString()}`
    };

    const result = await transporter.sendMail(mailOptions);
    
    console.log('✅ Test email sent successfully:', result.messageId);
    return { success: true, messageId: result.messageId };
    
  } catch (error) {
    console.error('❌ Failed to send test email:', error);
    throw new Error(`Failed to send test email: ${error.message}`);
  }
};