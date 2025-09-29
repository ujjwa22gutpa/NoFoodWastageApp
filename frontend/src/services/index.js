// Export all services from a central location
export { api, API_ENDPOINTS } from './api.js';
export { authService } from './authService.js';
export { donationService } from './donationService.js';
export { donorService } from './donorService.js';
export { ngoService } from './ngoService.js';

/**
 * Service Factory
 * 
 * Provides convenient access to all services with type hints
 */
export const services = {
  auth: authService,
  donation: donationService,
  donor: donorService,
  ngo: ngoService,
};

// Default export for convenience
export default services;