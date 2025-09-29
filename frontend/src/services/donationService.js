import { api, API_ENDPOINTS } from './api.js';

/**
 * Donation Service
 * 
 * Handles all donation-related API calls
 */
export const donationService = {
  /**
   * Create a new donation
   */
  async createDonation(donationData) {
    return api.post(API_ENDPOINTS.donations.create, donationData);
  },

  /**
   * Get donations by donor ID
   */
  async getDonationsByDonor(donorId) {
    return api.get(API_ENDPOINTS.donations.byDonor.replace(':donorId', donorId));
  },

  /**
   * Get donations by NGO ID
   */
  async getDonationsByNGO(ngoId) {
    return api.get(API_ENDPOINTS.donations.byNGO.replace(':ngoId', ngoId));
  },

  /**
   * Get all donations (admin/analytics)
   */
  async getAllDonations(filters = {}) {
    const queryParams = new URLSearchParams(filters).toString();
    const url = queryParams 
      ? `${API_ENDPOINTS.donations.getAll}?${queryParams}` 
      : API_ENDPOINTS.donations.getAll;
    
    return api.get(url);
  },

  /**
   * Get donation by ID
   */
  async getDonationById(donationId) {
    return api.get(API_ENDPOINTS.donations.getById.replace(':id', donationId));
  },

  /**
   * Update donation status
   */
  async updateDonationStatus(donationId, status, notes = '') {
    return api.put(API_ENDPOINTS.donations.updateStatus.replace(':id', donationId), {
      status,
      notes,
    });
  },

  /**
   * Cancel donation
   */
  async cancelDonation(donationId, reason = '') {
    return api.put(API_ENDPOINTS.donations.cancel.replace(':id', donationId), {
      reason,
    });
  },

  /**
   * Search donations
   */
  async searchDonations(searchTerm, filters = {}) {
    const queryParams = new URLSearchParams({ 
      search: searchTerm, 
      ...filters 
    }).toString();
    
    return api.get(`${API_ENDPOINTS.donations.search}?${queryParams}`);
  },

  /**
   * Get donation statistics
   */
  async getDonationStats(timeframe = 'month') {
    return api.get(`${API_ENDPOINTS.donations.stats}?timeframe=${timeframe}`);
  },

  /**
   * Upload donation images
   */
  async uploadDonationImages(donationId, imageFiles) {
    const formData = new FormData();
    
    // Add each image file to FormData
    imageFiles.forEach((file, index) => {
      formData.append(`images`, file);
    });
    
    return api.post(
      API_ENDPOINTS.donations.uploadImages.replace(':id', donationId),
      formData,
      true, // Include auth
      'multipart/form-data' // Content type for file uploads
    );
  },

  /**
   * Get nearby donations (for NGOs)
   */
  async getNearbyDonations(latitude, longitude, radius = 10) {
    const queryParams = new URLSearchParams({
      lat: latitude,
      lng: longitude,
      radius,
    }).toString();
    
    return api.get(`${API_ENDPOINTS.donations.nearby}?${queryParams}`);
  },
};