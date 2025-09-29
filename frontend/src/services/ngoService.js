import { api, API_ENDPOINTS } from './api.js';

/**
 * NGO Service
 * 
 * Handles all NGO-related API calls
 */
export const ngoService = {
  /**
   * Get NGO profile by ID
   */
  async getNGOProfile(ngoId) {
    return api.get(API_ENDPOINTS.ngo.profile.replace(':id', ngoId));
  },

  /**
   * Update NGO profile
   */
  async updateNGOProfile(ngoId, profileData) {
    return api.put(API_ENDPOINTS.ngo.updateProfile.replace(':id', ngoId), profileData);
  },

  /**
   * Get NGO dashboard data
   */
  async getNGODashboard(ngoId) {
    return api.get(API_ENDPOINTS.ngo.dashboard.replace(':id', ngoId));
  },

  /**
   * Get NGO's received donations
   */
  async getNGODonations(ngoId, page = 1, limit = 10, status = '') {
    const queryParams = new URLSearchParams({ page, limit });
    if (status) queryParams.append('status', status);
    
    return api.get(
      `${API_ENDPOINTS.ngo.receivedDonations.replace(':id', ngoId)}?${queryParams.toString()}`
    );
  },

  /**
   * Accept a donation request
   */
  async acceptDonation(ngoId, donationId, pickupTime, notes = '') {
    return api.post(API_ENDPOINTS.ngo.acceptDonation.replace(':id', ngoId), {
      donationId,
      pickupTime,
      notes,
    });
  },

  /**
   * Reject a donation request
   */
  async rejectDonation(ngoId, donationId, reason) {
    return api.post(API_ENDPOINTS.ngo.rejectDonation.replace(':id', ngoId), {
      donationId,
      reason,
    });
  },

  /**
   * Mark donation as collected
   */
  async markDonationCollected(ngoId, donationId, collectionNotes = '') {
    return api.post(API_ENDPOINTS.ngo.markCollected.replace(':id', ngoId), {
      donationId,
      collectionNotes,
    });
  },

  /**
   * Get NGO statistics
   */
  async getNGOStats(ngoId) {
    return api.get(API_ENDPOINTS.ngo.stats.replace(':id', ngoId));
  },

  /**
   * Search for available donations near NGO
   */
  async searchNearbyDonations(ngoId, filters = {}) {
    const queryParams = new URLSearchParams(filters).toString();
    const url = queryParams 
      ? `${API_ENDPOINTS.ngo.nearbyDonations.replace(':id', ngoId)}?${queryParams}` 
      : API_ENDPOINTS.ngo.nearbyDonations.replace(':id', ngoId);
    
    return api.get(url);
  },

  /**
   * Update NGO operational areas
   */
  async updateOperationalAreas(ngoId, areas) {
    return api.put(API_ENDPOINTS.ngo.operationalAreas.replace(':id', ngoId), {
      areas,
    });
  },

  /**
   * Get NGO operational areas
   */
  async getOperationalAreas(ngoId) {
    return api.get(API_ENDPOINTS.ngo.operationalAreas.replace(':id', ngoId));
  },

  /**
   * Update NGO verification documents
   */
  async updateVerificationDocuments(ngoId, documents) {
    const formData = new FormData();
    
    // Add each document to FormData
    documents.forEach((doc, index) => {
      formData.append(`documents`, doc.file);
      formData.append(`documentTypes`, doc.type);
    });
    
    return api.post(
      API_ENDPOINTS.ngo.verificationDocs.replace(':id', ngoId),
      formData,
      true, // Include auth
      'multipart/form-data' // Content type for file uploads
    );
  },

  /**
   * Get NGO verification status
   */
  async getVerificationStatus(ngoId) {
    return api.get(API_ENDPOINTS.ngo.verificationStatus.replace(':id', ngoId));
  },

  /**
   * Get all verified NGOs (public)
   */
  async getVerifiedNGOs(location = '', category = '') {
    const queryParams = new URLSearchParams();
    if (location) queryParams.append('location', location);
    if (category) queryParams.append('category', category);
    
    const url = queryParams.toString() 
      ? `${API_ENDPOINTS.ngo.verified}?${queryParams.toString()}`
      : API_ENDPOINTS.ngo.verified;
    
    return api.get(url, false); // Public endpoint, no auth required
  },

  /**
   * Request donation from specific donor
   */
  async requestDonation(ngoId, donorId, requestData) {
    return api.post(API_ENDPOINTS.ngo.requestDonation.replace(':id', ngoId), {
      donorId,
      ...requestData,
    });
  },

  /**
   * Update NGO notification preferences
   */
  async updateNotificationPreferences(ngoId, preferences) {
    return api.put(API_ENDPOINTS.ngo.notifications.replace(':id', ngoId), preferences);
  },

  /**
   * Get NGO notification preferences
   */
  async getNotificationPreferences(ngoId) {
    return api.get(API_ENDPOINTS.ngo.notifications.replace(':id', ngoId));
  },
};