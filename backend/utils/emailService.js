import nodemailer from 'nodemailer';

/**
 * Email Service for FoodConnect
 * 
 * Handles sending various types of emails including:
 * - Password reset emails
 * - OTP-based password reset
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
      subject: 'Reset Your Password - FoodConnect',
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
            .header { background: #ff6b35; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 5px 5px; }
            .button { display: inline-block; background: #ff6b35; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .warning { background: #fff3cd; border: 1px solid #ffeaa7; color: #856404; padding: 15px; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🔐 Password Reset Request</h1>
            </div>
            <div class="content">
              <h2>Hello ${userName},</h2>
              
              <p>We received a request to reset your password for your FoodConnect account. If you made this request, click the button below to reset your password:</p>
              
              <div style="text-align: center;">
                <a href="${resetUrl}" class="button">Reset My Password</a>
              </div>
              
              <p>Or copy and paste this link into your browser:</p>
              <p style="word-break: break-all; background: #f0f0f0; padding: 10px; border-radius: 3px;">
                ${resetUrl}
              </p>
              
              <div class="warning">
                ⚠️ <strong>Security Notice:</strong><br>
                • This password reset link will expire in 1 hour<br>
                • If you didn't request this reset, please ignore this email<br>
                • Your password will remain unchanged unless you click the link above
              </div>
              
              <p><strong>For your security:</strong></p>
              <ul>
                <li>🔒 Choose a strong, unique password</li>
                <li>🚫 Don't share your login credentials with anyone</li>
                <li>🔄 Consider changing your password regularly</li>
              </ul>
              
              <p>Thank you for using FoodConnect!</p>
            </div>
            <div class="footer">
              <p>© 2024 FoodConnect | Secure. Simple. Sustainable.</p>
              <p>If you didn't request this password reset, please ignore this email.</p>
            </div>
          </div>
        </body>
        </html>
      `
    };

    // Send the email
    const result = await transporter.sendMail(mailOptions);
    
    return {
      success: true,
      messageId: result.messageId,
      resetUrl: resetUrl // For development/testing
    };

  } catch (error) {
    console.error('Password reset email sending error:', error);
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
            .header { background: #2196F3; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 5px 5px; }
            .otp-box { 
              background: #e3f2fd; 
              border: 2px solid #2196F3; 
              color: #1565C0; 
              padding: 20px; 
              border-radius: 8px; 
              margin: 20px 0; 
              text-align: center;
              font-size: 32px;
              font-weight: bold;
              letter-spacing: 8px;
              font-family: 'Courier New', monospace;
            }
            .warning { background: #fff3cd; border: 1px solid #ffeaa7; color: #856404; padding: 15px; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
            .expiry { color: #d32f2f; font-weight: bold; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🔑 Password Reset OTP</h1>
            </div>
            <div class="content">
              <h2>Hello ${userName},</h2>
              
              <p>We received a request to reset your password for your FoodConnect account. Please use the following One-Time Password (OTP) to reset your password:</p>
              
              <div class="otp-box">
                ${otp}
              </div>
              
              <p style="text-align: center; margin-top: 10px;">
                <strong>Enter this code in the password reset form</strong>
              </p>
              
              <div class="warning">
                ⏰ <strong>Time Sensitive:</strong><br>
                • This OTP will expire in <span class="expiry">${expiryMinutes} minutes</span><br>
                • Use this code only once to reset your password<br>
                • If you didn't request this reset, please ignore this email
              </div>
              
              <p><strong>Security Tips:</strong></p>
              <ul>
                <li>🔒 Never share this OTP with anyone</li>
                <li>🚫 FoodConnect will never ask for your OTP via phone or email</li>
                <li>⚡ Complete the password reset process quickly</li>
                <li>🔄 Choose a strong, unique password for your account</li>
              </ul>
              
              <p><strong>Need help?</strong> If you're having trouble resetting your password, please contact our support team.</p>
              
              <p>Thank you for using FoodConnect!</p>
            </div>
            <div class="footer">
              <p>© 2024 FoodConnect | Secure. Simple. Sustainable.</p>
              <p>If you didn't request this password reset, please ignore this email.</p>
            </div>
          </div>
        </body>
        </html>
      `
    };

    // Send the email
    const result = await transporter.sendMail(mailOptions);
    
    console.log(`✅ Password reset OTP email sent successfully`);
    console.log(`📧 To: ${email}`);
    console.log(`🔑 OTP: ${otp.substring(0, 2)}**** (${expiryMinutes} min expiry)`);
    console.log(`📨 Message ID: ${result.messageId}`);
    
    return {
      success: true,
      messageId: result.messageId,
      otp: process.env.NODE_ENV !== 'production' ? otp : undefined // Only in development
    };

  } catch (error) {
    console.error('❌ Password reset OTP email sending error:', error);
    throw new Error(`Failed to send password reset OTP email: ${error.message}`);
  }
};

/**
 * Test email configuration
 * @returns {Object} - Test result with success status and message
 */
export const testEmailConfig = async () => {
  try {
    const transporter = createTransporter();
    await transporter.verify();
    return { success: true, message: 'Email configuration is valid' };
  } catch (error) {
    console.error('Email config test failed:', error);
    return { success: false, message: error.message };
  }
};

/**
 * Send test email
 * @param {string} to - Test recipient email
 * @returns {Object} - Send result
 */
export const sendTestEmail = async (to) => {
  try {
    const transporter = createTransporter();
    
    const mailOptions = {
      from: {
        name: 'FoodConnect',
        address: process.env.EMAIL_USER
      },
      to: to,
      subject: 'Test Email - FoodConnect',
      text: 'This is a test email from FoodConnect email service.'
    };

    const result = await transporter.sendMail(mailOptions);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('Test email sending error:', error);
    throw new Error(`Failed to send test email: ${error.message}`);
  }
};