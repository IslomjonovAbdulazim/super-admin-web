import { apiRequest, handleApiResponse } from './api';
import { ENDPOINTS, STORAGE_KEYS } from '../utils/constants';
import { getFromStorage, setToStorage, removeFromStorage } from '../utils/helpers';

// Login function
export const login = async (email, password) => {
  return handleApiResponse(
    apiRequest.post(ENDPOINTS.LOGIN, { email, password })
  );
};

// Logout function
export const logout = () => {
  removeFromStorage(STORAGE_KEYS.TOKEN);
  removeFromStorage(STORAGE_KEYS.USER);
  window.location.href = '/login';
};

// Save auth data to localStorage
export const saveAuthData = (token, user) => {
  setToStorage(STORAGE_KEYS.TOKEN, token);
  setToStorage(STORAGE_KEYS.USER, user);
};

// Get current user from localStorage
export const getCurrentUser = () => {
  return getFromStorage(STORAGE_KEYS.USER);
};

// Get auth token from localStorage
export const getAuthToken = () => {
  return getFromStorage(STORAGE_KEYS.TOKEN);
};

// Check if user is authenticated
export const isAuthenticated = () => {
  const token = getAuthToken();
  const user = getCurrentUser();
  return !!(token && user);
};

// Check if user has required role
export const hasRole = (requiredRole) => {
  const user = getCurrentUser();
  return user?.role === requiredRole;
};

// Refresh token
export const refreshToken = async () => {
  return handleApiResponse(
    apiRequest.post(ENDPOINTS.REFRESH)
  );
};

// Get current user profile from API
export const getUserProfile = async () => {
  return handleApiResponse(
    apiRequest.get(ENDPOINTS.ME)
  );
};

// Initialize auth on app start
export const initializeAuth = async () => {
  const token = getAuthToken();
  
  if (!token) {
    return { authenticated: false };
  }

  try {
    // Verify token is still valid
    const response = await getUserProfile();
    
    if (response.success) {
      return { 
        authenticated: true, 
        user: response.data.user 
      };
    } else {
      // Token is invalid, clear auth data
      logout();
      return { authenticated: false };
    }
  } catch (error) {
    // Network error or invalid token
    logout();
    return { authenticated: false };
  }
};

// Auth validation helpers
export const validateLoginForm = (email, password) => {
  const errors = {};

  if (!email) {
    errors.email = 'Email is required';
  } else if (!/\S+@\S+\.\S+/.test(email)) {
    errors.email = 'Email format is invalid';
  }

  if (!password) {
    errors.password = 'Password is required';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};