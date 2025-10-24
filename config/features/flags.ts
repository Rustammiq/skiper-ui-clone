/**
 * Feature flags configuration
 * Centralized feature flag management for enabling/disabling features
 */

export interface FeatureFlag {
  name: string;
  enabled: boolean;
  description: string;
  environment: 'development' | 'staging' | 'production';
  dependencies?: string[];
}

export const FEATURE_FLAGS: Record<string, FeatureFlag> = {
  // AI Features
  AI_CHAT: {
    name: 'ai_chat',
    enabled: true,
    description: 'Enable AI chat functionality',
    environment: 'development',
  },
  AI_CONTENT_GENERATION: {
    name: 'ai_content_generation',
    enabled: true,
    description: 'Enable AI-powered content generation',
    environment: 'development',
  },
  AI_ANALYTICS: {
    name: 'ai_analytics',
    enabled: false,
    description: 'Enable AI-powered analytics insights',
    environment: 'development',
  },

  // Dashboard Features
  ADVANCED_DASHBOARD: {
    name: 'advanced_dashboard',
    enabled: true,
    description: 'Enable advanced dashboard features',
    environment: 'development',
  },
  REAL_TIME_UPDATES: {
    name: 'real_time_updates',
    enabled: true,
    description: 'Enable real-time dashboard updates',
    environment: 'development',
  },
  CUSTOM_THEMES: {
    name: 'custom_themes',
    enabled: false,
    description: 'Enable custom theme creation',
    environment: 'development',
  },

  // Integration Features
  STRIPE_INTEGRATION: {
    name: 'stripe_integration',
    enabled: true,
    description: 'Enable Stripe payment integration',
    environment: 'development',
  },
  EMAIL_INTEGRATION: {
    name: 'email_integration',
    enabled: true,
    description: 'Enable email service integration',
    environment: 'development',
  },
  WHATSAPP_INTEGRATION: {
    name: 'whatsapp_integration',
    enabled: false,
    description: 'Enable WhatsApp integration',
    environment: 'development',
  },
  GITHUB_INTEGRATION: {
    name: 'github_integration',
    enabled: false,
    description: 'Enable GitHub integration',
    environment: 'development',
  },

  // Team Features
  TEAM_MANAGEMENT: {
    name: 'team_management',
    enabled: false,
    description: 'Enable team management features',
    environment: 'development',
  },
  COLLABORATION_TOOLS: {
    name: 'collaboration_tools',
    enabled: false,
    description: 'Enable collaboration tools',
    environment: 'development',
  },

  // Performance Features
  ADVANCED_CACHING: {
    name: 'advanced_caching',
    enabled: true,
    description: 'Enable advanced caching strategies',
    environment: 'development',
  },
  LAZY_LOADING: {
    name: 'lazy_loading',
    enabled: true,
    description: 'Enable lazy loading for components',
    environment: 'development',
  },
  SERVICE_WORKER: {
    name: 'service_worker',
    enabled: false,
    description: 'Enable service worker for offline functionality',
    environment: 'development',
  },

  // Security Features
  TWO_FACTOR_AUTH: {
    name: 'two_factor_auth',
    enabled: false,
    description: 'Enable two-factor authentication',
    environment: 'development',
  },
  ADVANCED_SECURITY: {
    name: 'advanced_security',
    enabled: true,
    description: 'Enable advanced security features',
    environment: 'development',
  },

  // Analytics Features
  ADVANCED_ANALYTICS: {
    name: 'advanced_analytics',
    enabled: true,
    description: 'Enable advanced analytics tracking',
    environment: 'development',
  },
  PERFORMANCE_MONITORING: {
    name: 'performance_monitoring',
    enabled: true,
    description: 'Enable performance monitoring',
    environment: 'development',
  },
} as const;

// Feature flag utilities
export class FeatureFlagManager {
  private static instance: FeatureFlagManager;
  private flags: Record<string, FeatureFlag>;

  private constructor() {
    this.flags = FEATURE_FLAGS;
  }

  public static getInstance(): FeatureFlagManager {
    if (!FeatureFlagManager.instance) {
      FeatureFlagManager.instance = new FeatureFlagManager();
    }
    return FeatureFlagManager.instance;
  }

  public isEnabled(flagName: string): boolean {
    const flag = this.flags[flagName];
    if (!flag) {return false;}

    // Check environment
    const currentEnv = process.env.NODE_ENV as 'development' | 'staging' | 'production';
    if (flag.environment !== currentEnv && flag.environment !== 'development') {
      return false;
    }

    // Check dependencies
    if (flag.dependencies) {
      for (const dependency of flag.dependencies) {
        if (!this.isEnabled(dependency)) {
          return false;
        }
      }
    }

    return flag.enabled;
  }

  public getAllFlags(): Record<string, FeatureFlag> {
    return { ...this.flags };
  }

  public updateFlag(flagName: string, enabled: boolean): void {
    if (this.flags[flagName]) {
      this.flags[flagName].enabled = enabled;
    }
  }
}

// Convenience function for checking feature flags
export const isFeatureEnabled = (flagName: string): boolean => {
  return FeatureFlagManager.getInstance().isEnabled(flagName);
};
