// API Configuration
export const API_BASE_URL = 'https://edutizimbackend-production.up.railway.app/api';

// API Endpoints
export const ENDPOINTS = {
  // Auth
  LOGIN: '/auth/login',
  REFRESH: '/auth/refresh',
  ME: '/auth/me',

  // Super Admin
  CENTERS: '/super-admin/centers',
  PAYMENTS: '/super-admin/payments',
  REVENUE_ANALYTICS: '/super-admin/analytics/revenue',
  CENTER_ANALYTICS: '/super-admin/analytics/centers',
};

// Local Storage Keys
export const STORAGE_KEYS = {
  TOKEN: 'super_admin_token',
  USER: 'super_admin_user',
};

// UI Constants
export const PAGINATION = {
  DEFAULT_SIZE: 20,
  SIZE_OPTIONS: [10, 20, 50, 100],
};

export const CENTER_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  EXPIRING: 'expiring',
};

export const CENTER_STATUS_LABELS = {
  [CENTER_STATUS.ACTIVE]: 'Active',
  [CENTER_STATUS.INACTIVE]: 'Inactive',
  [CENTER_STATUS.EXPIRING]: 'Expiring Soon',
};

export const REVENUE_PERIODS = {
  WEEKLY: 'weekly',
  MONTHLY: 'monthly',
  YEARLY: 'yearly',
};

export const REVENUE_PERIOD_LABELS = {
  [REVENUE_PERIODS.WEEKLY]: 'Weekly',
  [REVENUE_PERIODS.MONTHLY]: 'Monthly',
  [REVENUE_PERIODS.YEARLY]: 'Yearly',
};

// UI Theme
export const THEME = {
  COLORS: {
    PRIMARY: '#2563eb',
    PRIMARY_DARK: '#1d4ed8',
    SUCCESS: '#10b981',
    WARNING: '#f59e0b',
    DANGER: '#ef4444',
    INFO: '#06b6d4',
    GRAY_50: '#f9fafb',
    GRAY_100: '#f3f4f6',
    GRAY_200: '#e5e7eb',
    GRAY_300: '#d1d5db',
    GRAY_400: '#9ca3af',
    GRAY_500: '#6b7280',
    GRAY_600: '#4b5563',
    GRAY_700: '#374151',
    GRAY_800: '#1f2937',
    GRAY_900: '#111827',
  },
  BREAKPOINTS: {
    SM: '640px',
    MD: '768px',
    LG: '1024px',
    XL: '1280px',
  },
  SIDEBAR_WIDTH: '280px',
  HEADER_HEIGHT: '64px',
};

// Navigation Items
export const NAVIGATION = [
  {
    name: 'Learning Centers',
    path: '/centers',
    icon: '🏫',
  },
  {
    name: 'Payments',
    path: '/payments',
    icon: '💰',
  },
  {
    name: 'Analytics',
    path: '/analytics',
    icon: '📈',
  },
];

// Messages
export const MESSAGES = {
  LOGIN_SUCCESS: 'Login successful!',
  LOGIN_ERROR: 'Invalid email or password',
  LOGOUT_SUCCESS: 'Logged out successfully',
  CENTER_CREATED: 'Learning center created successfully',
  CENTER_UPDATED: 'Learning center updated successfully',
  CENTER_DELETED: 'Learning center deleted successfully',
  PAYMENT_ADDED: 'Payment added successfully',
  LOADING: 'Loading...',
  NO_DATA: 'No data available',
  ERROR_GENERIC: 'Something went wrong. Please try again.',
  CONFIRM_DELETE: 'Are you sure you want to delete this center?',
};