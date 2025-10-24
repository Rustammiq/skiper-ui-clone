/**
 * Supabase configuration and settings
 * Centralized configuration for all Supabase-related settings
 */

export const SUPABASE_CONFIG = {
  // Database URLs
  URL: process.env.NEXT_PUBLIC_SUPABASE_URL!,
  ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY!,

  // Database tables
  TABLES: {
    USERS: 'users',
    PROFILES: 'profiles',
    INVOICES: 'invoices',
    PROJECTS: 'projects',
    TEAMS: 'teams',
    NOTIFICATIONS: 'notifications',
    ACTIVITY_LOGS: 'activity_logs',
    INTEGRATIONS: 'integrations',
    AI_SESSIONS: 'ai_sessions',
  },

  // Storage buckets
  STORAGE: {
    AVATARS: 'avatars',
    DOCUMENTS: 'documents',
    INVOICES: 'invoices',
    TEMPLATES: 'templates',
  },

  // Row Level Security policies
  RLS_POLICIES: {
    ENABLED: true,
    USER_ISOLATION: true, // Users can only access their own data
    TEAM_ISOLATION: true,  // Team members can access team data
  },

  // Realtime subscriptions
  REALTIME: {
    ENABLED: true,
    CHANNELS: {
      NOTIFICATIONS: 'notifications',
      ACTIVITY: 'activity',
      COLLABORATION: 'collaboration',
    },
  },

  // Edge functions
  FUNCTIONS: {
    STRIPE_WEBHOOK: 'stripe-webhook',
    AI_PROCESSING: 'ai-processing',
    EMAIL_SENDING: 'email-sending',
    DATA_SYNC: 'data-sync',
  },
} as const;

// Database schema validation
export const SCHEMA_VALIDATION = {
  STRICT_MODE: true,
  REQUIRED_FIELDS: {
    USERS: ['id', 'email', 'created_at'],
    PROFILES: ['id', 'user_id', 'full_name'],
    INVOICES: ['id', 'user_id', 'amount', 'status', 'created_at'],
  },
} as const;

// Connection settings
export const CONNECTION_CONFIG = {
  POOL_SIZE: 20,
  CONNECTION_TIMEOUT: 10000,
  QUERY_TIMEOUT: 30000,
  RETRY_ATTEMPTS: 3,
} as const;
