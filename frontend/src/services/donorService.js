import { api, API_ENDPOINTS } from './api.js';

/**
 * Donor Service
 * 
 * Handles all donor-related API calls
 */
export const donorService = {
  /**
   * Get donor profile by ID
   */
  async getDonorProfile(donorId) {
    return api.get(API_ENDPOINTS.donor.profile.replace(':id', donorId));
  },

  /**
   * Update donor profile
   */
  async updateDonorProfile(donorId, profileData) {
    return api.put(API_ENDPOINTS.donor.updateProfile.replace(':id', donorId), profileData);
  },

  /**
   * Get donor dashboard data
   */
  async getDonorDashboard(donorId) {
    return api.get(API_ENDPOINTS.donor.dashboard.replace(':id', donorId));
  },

  /**
   * Get donor donation history
   */
  async getDonorDonationHistory(donorId, page = 1, limit = 10) {
    const queryParams = new URLSearchParams({ page, limit }).toString();
    return api.get(
      `${API_ENDPOINTS.donor.donationHistory.replace(':id', donorId)}?${queryParams}`
    );
  },

  /**
   * Get donor statistics
   */
  async getDonorStats(donorId) {
    return api.get(API_ENDPOINTS.donor.stats.replace(':id', donorId));
  },

  /**
   * Update donor preferences
   */
  async updateDonorPreferences(donorId, preferences) {
    return api.put(API_ENDPOINTS.donor.preferences.replace(':id', donorId), preferences);
  },

  /**
   * Get donor preferences
   */
  async getDonorPreferences(donorId) {
    return api.get(API_ENDPOINTS.donor.preferences.replace(':id', donorId));
  },

  /**
   * Add donor address
   */
  async addDonorAddress(donorId, addressData) {
    return api.post(API_ENDPOINTS.donor.addresses.replace(':id', donorId), addressData);
  },

  /**
   * Update donor address
   */
  async updateDonorAddress(donorId, addressId, addressData) {
    return api.put(
      `${API_ENDPOINTS.donor.addresses.replace(':id', donorId)}/${addressId}`,
      addressData
    );
  },

  /**
   * Delete donor address
   */
  async deleteDonorAddress(donorId, addressId) {
    return api.delete(
      `${API_ENDPOINTS.donor.addresses.replace(':id', donorId)}/${addressId}`
    );
  },

  /**
   * Get donor addresses
   */
  async getDonorAddresses(donorId) {
    return api.get(API_ENDPOINTS.donor.addresses.replace(':id', donorId));
  },

  /**
   * Update donor notification settings
   */
  async updateNotificationSettings(donorId, settings) {
    return api.put(API_ENDPOINTS.donor.notifications.replace(':id', donorId), settings);
  },

  /**
   * Get donor notification settings
   */
  async getNotificationSettings(donorId) {
    return api.get(API_ENDPOINTS.donor.notifications.replace(':id', donorId));
  },
};