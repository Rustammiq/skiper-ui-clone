/**
 * Centralized API endpoints configuration
 * All API endpoints should be defined here for consistency and easy maintenance
 */

export const API_ENDPOINTS = {
  // Authentication endpoints
  AUTH: {
    LOGIN: '/api/auth/login',
    LOGOUT: '/api/auth/logout',
    REGISTER: '/api/auth/register',
    REFRESH: '/api/auth/refresh',
    VERIFY_EMAIL: '/api/auth/verify-email',
    RESET_PASSWORD: '/api/auth/reset-password',
  },

  // User management
  USER: {
    PROFILE: '/api/user/profile',
    UPDATE_PROFILE: '/api/user/profile',
    DELETE_ACCOUNT: '/api/user/account',
    PREFERENCES: '/api/user/preferences',
  },

  // Dashboard data
  DASHBOARD: {
    OVERVIEW: '/api/dashboard/overview',
    STATS: '/api/dashboard/stats',
    RECENT_ACTIVITY: '/api/dashboard/activity',
    NOTIFICATIONS: '/api/dashboard/notifications',
  },

  // Invoice system
  INVOICES: {
    LIST: '/api/invoices',
    CREATE: '/api/invoices',
    UPDATE: (id: string) => `/api/invoices/${id}`,
    DELETE: (id: string) => `/api/invoices/${id}`,
    DOWNLOAD: (id: string) => `/api/invoices/${id}/download`,
    SEND: (id: string) => `/api/invoices/${id}/send`,
  },

  // Projects
  PROJECTS: {
    LIST: '/api/projects',
    CREATE: '/api/projects',
    UPDATE: (id: string) => `/api/projects/${id}`,
    DELETE: (id: string) => `/api/projects/${id}`,
    DETAILS: (id: string) => `/api/projects/${id}`,
  },

  // AI services
  AI: {
    CHAT: '/api/ai/chat',
    GENERATE_CONTENT: '/api/ai/generate',
    ANALYZE_DATA: '/api/ai/analyze',
    OPTIMIZE_TEXT: '/api/ai/optimize',
  },

  // Integrations
  INTEGRATIONS: {
    STRIPE: '/api/integrations/stripe',
    EMAIL: '/api/integrations/email',
    WHATSAPP: '/api/integrations/whatsapp',
    GITHUB: '/api/integrations/github',
  },

  // Analytics
  ANALYTICS: {
    TRACK: '/api/analytics/track',
    EVENTS: '/api/analytics/events',
    PERFORMANCE: '/api/analytics/performance',
  },
} as const;

// External API endpoints
export const EXTERNAL_APIS = {
  SUPABASE: {
    AUTH: '/auth/v1',
    REST: '/rest/v1',
    REALTIME: '/realtime/v1',
  },
  STRIPE: {
    PAYMENT_INTENTS: 'https://api.stripe.com/v1/payment_intents',
    CUSTOMERS: 'https://api.stripe.com/v1/customers',
    SUBSCRIPTIONS: 'https://api.stripe.com/v1/subscriptions',
  },
  GEMINI: 'https://generativelanguage.googleapis.com/v1beta',
} as const;

// API configuration
export const API_CONFIG = {
  TIMEOUT: 30000, // 30 seconds
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000, // 1 second
  BASE_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000',
} as const;
