import { apiRequest, handleApiResponse } from './api';
import { ENDPOINTS } from '../utils/constants';
import { buildQueryString } from '../utils/helpers';

// Learning Centers API calls
export const getCenters = async (params = {}) => {
  console.log('🚀 getCenters called with params:', params);
  const queryString = buildQueryString(params);
  const url = `${ENDPOINTS.CENTERS}${queryString}`;
  console.log('📡 Making request to:', url);
  
  try {
    const result = await handleApiResponse(
      apiRequest.get(url)
    );
    console.log('🎯 getCenters result:', result);
    return result;
  } catch (error) {
    console.error('💥 getCenters error:', error);
    throw error;
  }
};

export const getCenterDetails = async (centerId) => {
  return handleApiResponse(
    apiRequest.get(`${ENDPOINTS.CENTERS}/${centerId}`)
  );
};

export const createCenter = async (centerData) => {
  return handleApiResponse(
    apiRequest.post(ENDPOINTS.CENTERS, centerData)
  );
};

export const updateCenterStatus = async (centerId, isActive) => {
  return handleApiResponse(
    apiRequest.patch(`${ENDPOINTS.CENTERS}/${centerId}/status`, { is_active: isActive })
  );
};

export const extendCenter = async (centerId, days, reason = '') => {
  return handleApiResponse(
    apiRequest.patch(`${ENDPOINTS.CENTERS}/${centerId}/extend`, { 
      days, 
      reason 
    })
  );
};

export const deleteCenter = async (centerId) => {
  return handleApiResponse(
    apiRequest.delete(`${ENDPOINTS.CENTERS}/${centerId}`)
  );
};

export const changeCenterPassword = async (centerId, newPassword) => {
  return handleApiResponse(
    apiRequest.patch(`${ENDPOINTS.CENTERS}/${centerId}/password`, {
      center_id: centerId,
      new_password: newPassword
    })
  );
};

export const changeCenterStudentLimit = async (centerId, newStudentLimit) => {
  return handleApiResponse(
    apiRequest.patch(`${ENDPOINTS.CENTERS}/${centerId}/student-limit`, {
      new_student_limit: newStudentLimit
    })
  );
};

// Payments API calls
export const getPayments = async (params = {}) => {
  const queryString = buildQueryString(params);
  return handleApiResponse(
    apiRequest.get(`${ENDPOINTS.PAYMENTS}${queryString}`)
  );
};

export const addPayment = async (paymentData) => {
  return handleApiResponse(
    apiRequest.post(ENDPOINTS.PAYMENTS, paymentData)
  );
};

// Analytics API calls
export const getRevenueAnalytics = async (period = 'monthly') => {
  return handleApiResponse(
    apiRequest.get(`${ENDPOINTS.REVENUE_ANALYTICS}?period=${period}`)
  );
};

export const getCenterAnalytics = async () => {
  return handleApiResponse(
    apiRequest.get(ENDPOINTS.CENTER_ANALYTICS)
  );
};

// Validation helpers
export const validateCenterForm = (centerData) => {
  const errors = {};

  if (!centerData.title?.trim()) {
    errors.title = 'Center title is required';
  }

  if (!centerData.owner_email?.trim()) {
    errors.owner_email = 'Owner email is required';
  } else if (!/\S+@\S+\.\S+/.test(centerData.owner_email)) {
    errors.owner_email = 'Invalid email format';
  }

  if (!centerData.owner_password?.trim()) {
    errors.owner_password = 'Owner password is required';
  } else if (centerData.owner_password.length < 6) {
    errors.owner_password = 'Password must be at least 6 characters';
  }

  if (!centerData.student_limit || centerData.student_limit < 1) {
    errors.student_limit = 'Student limit must be at least 1';
  } else if (centerData.student_limit > 1000) {
    errors.student_limit = 'Student limit cannot exceed 1000';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export const validatePaymentForm = (paymentData) => {
  const errors = {};

  if (!paymentData.center_id) {
    errors.center_id = 'Please select a center';
  }

  if (!paymentData.amount || paymentData.amount <= 0) {
    errors.amount = 'Amount must be greater than 0';
  } else if (paymentData.amount > 10000) {
    errors.amount = 'Amount cannot exceed 10,000 UZS';
  }

  if (!paymentData.days_added || paymentData.days_added <= 0) {
    errors.days_added = 'Days must be greater than 0';
  } else if (paymentData.days_added > 365) {
    errors.days_added = 'Cannot add more than 365 days';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export const validateExtendForm = (data) => {
  const errors = {};

  if (!data.days || data.days <= 0) {
    errors.days = 'Days must be greater than 0';
  } else if (data.days > 365) {
    errors.days = 'Cannot extend more than 365 days';
  }

  if (!data.reason?.trim()) {
    errors.reason = 'Reason is required';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export const validatePasswordChangeForm = (data) => {
  const errors = {};

  if (!data.new_password?.trim()) {
    errors.new_password = 'New password is required';
  } else if (data.new_password.length < 6) {
    errors.new_password = 'Password must be at least 6 characters';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export const validateStudentLimitForm = (data) => {
  const errors = {};

  if (!data.new_student_limit || data.new_student_limit <= 0) {
    errors.new_student_limit = 'Student limit must be greater than 0';
  } else if (data.new_student_limit > 1000) {
    errors.new_student_limit = 'Student limit cannot exceed 1000';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};