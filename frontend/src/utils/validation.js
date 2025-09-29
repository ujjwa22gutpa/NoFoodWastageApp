/**
 * Form Validation Utilities
 * 
 * Helper functions for validating form inputs
 * in the food donation form
 */

export const validateFormData = (formData) => {
  const errors = {};

  // Food Type validation
  if (!formData.foodType) {
    errors.foodType = 'Please select a food type';
  }

  // Quantity validation
  if (!formData.quantity) {
    errors.quantity = 'Please enter the quantity';
  } else if (isNaN(formData.quantity) || parseInt(formData.quantity) <= 0) {
    errors.quantity = 'Quantity must be a positive number';
  } else if (parseInt(formData.quantity) > 500) {
    errors.quantity = 'Quantity cannot exceed 500 servings';
  }

  // Expiry DateTime validation
  if (!formData.expiryDateTime) {
    errors.expiryDateTime = 'Please select expiry date and time';
  } else {
    const selectedDate = new Date(formData.expiryDateTime);
    const now = new Date();
    
    if (selectedDate <= now) {
      errors.expiryDateTime = 'Expiry date must be in the future';
    }
    
    // Check if expiry is too far in the future (more than 30 days)
    const maxDate = new Date();
    maxDate.setDate(maxDate.getDate() + 30);
    
    if (selectedDate > maxDate) {
      errors.expiryDateTime = 'Expiry date cannot be more than 30 days from now';
    }
  }

  // Pickup Address validation
  if (!formData.pickupAddress) {
    errors.pickupAddress = 'Please enter the pickup address';
  } else if (formData.pickupAddress.length < 10) {
    errors.pickupAddress = 'Please provide a more detailed address (minimum 10 characters)';
  } else if (formData.pickupAddress.length > 200) {
    errors.pickupAddress = 'Address is too long (maximum 200 characters)';
  }

  // Location validation
  if (!formData.location) {
    errors.location = 'Please select a location on the map';
  }

  // Description validation (optional but with length limits)
  if (formData.description && formData.description.length > 300) {
    errors.description = 'Description is too long (maximum 300 characters)';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export const validateField = (fieldName, value, formData = {}) => {
  switch (fieldName) {
    case 'foodType':
      return value ? '' : 'Please select a food type';
      
    case 'quantity':
      if (!value) return 'Please enter the quantity';
      if (isNaN(value) || parseInt(value) <= 0) return 'Quantity must be a positive number';
      if (parseInt(value) > 500) return 'Quantity cannot exceed 500 servings';
      return '';
      
    case 'expiryDateTime':
      if (!value) return 'Please select expiry date and time';
      
      const selectedDate = new Date(value);
      const now = new Date();
      
      if (selectedDate <= now) return 'Expiry date must be in the future';
      
      const maxDate = new Date();
      maxDate.setDate(maxDate.getDate() + 30);
      
      if (selectedDate > maxDate) return 'Expiry date cannot be more than 30 days from now';
      return '';
      
    case 'pickupAddress':
      if (!value) return 'Please enter the pickup address';
      if (value.length < 10) return 'Please provide a more detailed address (minimum 10 characters)';
      if (value.length > 200) return 'Address is too long (maximum 200 characters)';
      return '';
      
    case 'description':
      if (value && value.length > 300) return 'Description is too long (maximum 300 characters)';
      return '';
      
    default:
      return '';
  }
};

export const formatValidationMessage = (fieldName, error) => {
  const fieldLabels = {
    foodType: 'Food Type',
    quantity: 'Quantity',
    expiryDateTime: 'Expiry Date & Time',
    pickupAddress: 'Pickup Address',
    description: 'Food Description',
    location: 'Location'
  };

  return {
    field: fieldLabels[fieldName] || fieldName,
    message: error
  };
};