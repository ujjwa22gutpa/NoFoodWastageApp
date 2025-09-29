import { authAPI, tokenUtils } from './api.js';

class AuthService {
  constructor() {
    this.user = this.getCurrentUser();
  }

  async register(userData) {
    try {
      const response = await authAPI.register(userData);
      
      if (response.token) {
        tokenUtils.setToken(response.token);
        this.setCurrentUser(response.user);
        
        // Store the role in localStorage
        localStorage.setItem('userRole', userData.role);
      }
      
      return {
        success: true,
        user: response.user,
        token: response.token,
        message: response.message || 'Registration successful'
      };
    } catch (error) {
      console.error('Registration error:', error);
      return {
        success: false,
        message: error.message || 'Registration failed'
      };
    }
  }

  async login(email, password, role = 'donor') {
    try {
      console.log('\n🔐 === LOGIN ATTEMPT ===');
      console.log('📧 Email:', email);
      console.log('👤 Role:', role);
      
      const response = await authAPI.login(email, password, role);
      
      console.log('✅ Login response:', response);
      
      if (response.token) {
        console.log('💾 Storing auth data...');
        tokenUtils.setToken(response.token);
        this.setCurrentUser(response.user);
        
        // Store the role in localStorage
        localStorage.setItem('userRole', role);
        
        console.log('📁 Stored in localStorage:', {
          token: !!localStorage.getItem('authToken'),
          user: !!localStorage.getItem('user'),
          role: localStorage.getItem('userRole')
        });
      }
      
      return {
        success: true,
        user: response.user,
        token: response.token,
        message: response.message || 'Login successful'
      };
    } catch (error) {
      console.error('Login error:', error);
      return {
        success: false,
        message: error.message || 'Login failed'
      };
    }
  }

  async logout() {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      this.clearUserData();
      return { success: true, message: 'Logged out successfully' };
    }
  }

  async requestPasswordResetOTP(email) {
    try {
      const response = await authAPI.requestPasswordResetOTP(email);
      
      return {
        success: true,
        message: response.message || 'OTP sent successfully'
      };
    } catch (error) {
      console.error('Request OTP error:', error);
      return {
        success: false,
        message: error.message || 'Failed to send OTP'
      };
    }
  }

  async resetPasswordWithOTP(email, otp, newPassword) {
    try {
      const response = await authAPI.resetPasswordWithOTP(email, otp, newPassword);
      
      return {
        success: true,
        message: response.message || 'Password reset successful',
        data: response.data
      };
    } catch (error) {
      console.error('Reset password error:', error);
      // Re-throw the error instead of returning success: false
      // This ensures the frontend component's catch block is triggered
      throw error;
    }
  }

  async checkOTPStatus(email) {
    try {
      const response = await authAPI.checkOTPStatus(email);
      
      return {
        success: true,
        isValid: response.isValid,
        expiresAt: response.expiresAt
      };
    } catch (error) {
      console.error('Check OTP status error:', error);
      return {
        success: false,
        isValid: false,
        message: error.message || 'Failed to check OTP status'
      };
    }
  }

  getCurrentUser() {
    try {
      const userStr = localStorage.getItem('user');
      return userStr ? JSON.parse(userStr) : null;
    } catch (error) {
      console.error('Error parsing user data:', error);
      return null;
    }
  }

  setCurrentUser(user) {
    this.user = user;
    localStorage.setItem('user', JSON.stringify(user));
  }

  clearUserData() {
    this.user = null;
    tokenUtils.removeToken();
    localStorage.removeItem('userRole');
  }

  isAuthenticated() {
    return tokenUtils.isAuthenticated() && this.user !== null;
  }

  getUserRole() {
    return this.user?.role || null;
  }

  hasRole(role) {
    return this.getUserRole() === role;
  }

  async validateSession() {
    if (!this.isAuthenticated()) {
      return false;
    }

    try {
      const response = await authAPI.getProfile();
      this.setCurrentUser(response.user);
      return true;
    } catch (error) {
      this.clearUserData();
      return false;
    }
  }
}

const authService = new AuthService();
export default authService;