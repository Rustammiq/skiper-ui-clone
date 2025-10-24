/**
 * Enhanced Security and Authentication System
 * Row Level Security, session management, and security utilities
 */

import { createClient } from '@/lib/supabase/server';
import { createClient as createClientComponent } from '@/lib/supabase/client';
import { logger } from '@/lib/logger';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

// Security configuration
export const SECURITY_CONFIG = {
  SESSION_TIMEOUT: 24 * 60 * 60 * 1000, // 24 hours
  MAX_LOGIN_ATTEMPTS: 5,
  LOCKOUT_DURATION: 15 * 60 * 1000, // 15 minutes
  PASSWORD_MIN_LENGTH: 8,
  REQUIRE_EMAIL_VERIFICATION: true,
  ENABLE_2FA: false, // Can be enabled via feature flags
} as const;

// User roles and permissions
export enum UserRole {
  ADMIN = 'admin',
  MANAGER = 'manager',
  USER = 'user',
  VIEWER = 'viewer',
}

export enum Permission {
  // Invoice permissions
  INVOICE_CREATE = 'invoice:create',
  INVOICE_READ = 'invoice:read',
  INVOICE_UPDATE = 'invoice:update',
  INVOICE_DELETE = 'invoice:delete',
  INVOICE_SEND = 'invoice:send',
  
  // Project permissions
  PROJECT_CREATE = 'project:create',
  PROJECT_READ = 'project:read',
  PROJECT_UPDATE = 'project:update',
  PROJECT_DELETE = 'project:delete',
  
  // User management permissions
  USER_CREATE = 'user:create',
  USER_READ = 'user:read',
  USER_UPDATE = 'user:update',
  USER_DELETE = 'user:delete',
  
  // Admin permissions
  ADMIN_ACCESS = 'admin:access',
  SYSTEM_SETTINGS = 'system:settings',
}

// Role-based permissions mapping
export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  [UserRole.ADMIN]: Object.values(Permission),
  [UserRole.MANAGER]: [
    Permission.INVOICE_CREATE,
    Permission.INVOICE_READ,
    Permission.INVOICE_UPDATE,
    Permission.INVOICE_SEND,
    Permission.PROJECT_CREATE,
    Permission.PROJECT_READ,
    Permission.PROJECT_UPDATE,
    Permission.USER_READ,
  ],
  [UserRole.USER]: [
    Permission.INVOICE_CREATE,
    Permission.INVOICE_READ,
    Permission.INVOICE_UPDATE,
    Permission.PROJECT_CREATE,
    Permission.PROJECT_READ,
    Permission.PROJECT_UPDATE,
  ],
  [UserRole.VIEWER]: [
    Permission.INVOICE_READ,
    Permission.PROJECT_READ,
  ],
};

// Security utilities
export class SecurityUtils {
  /**
   * Validate user permissions
   */
  static hasPermission(userRole: UserRole, permission: Permission): boolean {
    const rolePermissions = ROLE_PERMISSIONS[userRole];
    return rolePermissions.includes(permission);
  }

  /**
   * Check if user has any of the required permissions
   */
  static hasAnyPermission(userRole: UserRole, permissions: Permission[]): boolean {
    return permissions.some(permission => this.hasPermission(userRole, permission));
  }

  /**
   * Check if user has all required permissions
   */
  static hasAllPermissions(userRole: UserRole, permissions: Permission[]): boolean {
    return permissions.every(permission => this.hasPermission(userRole, permission));
  }

  /**
   * Validate password strength
   */
  static validatePassword(password: string): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (password.length < SECURITY_CONFIG.PASSWORD_MIN_LENGTH) {
      errors.push(`Password must be at least ${SECURITY_CONFIG.PASSWORD_MIN_LENGTH} characters long`);
    }

    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }

    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }

    if (!/\d/.test(password)) {
      errors.push('Password must contain at least one number');
    }

    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      errors.push('Password must contain at least one special character');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Generate secure random token
   */
  static generateSecureToken(length: number = 32): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    const array = new Uint8Array(length);
    crypto.getRandomValues(array);
    
    for (let i = 0; i < length; i++) {
      result += chars[array[i] % chars.length];
    }
    
    return result;
  }

  /**
   * Sanitize user input
   */
  static sanitizeInput(input: string): string {
    return input
      .trim()
      .replace(/[<>]/g, '') // Remove potential HTML tags
      .replace(/['"]/g, '') // Remove quotes
      .substring(0, 1000); // Limit length
  }

  /**
   * Validate email format
   */
  static validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Check for suspicious activity patterns
   */
  static detectSuspiciousActivity(activities: any[]): boolean {
    // Check for rapid successive actions
    const now = Date.now();
    const recentActivities = activities.filter(
      activity => now - new Date(activity.created_at).getTime() < 60000 // Last minute
    );

    return recentActivities.length > 10; // More than 10 actions per minute
  }
}

// Authentication middleware
export async function requireAuth(requiredPermissions?: Permission[]) {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) {
    logger.warn('Unauthenticated access attempt', 'auth-middleware');
    redirect('/login');
  }

  // Get user profile with role
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (profileError || !profile) {
    logger.error('Failed to fetch user profile', 'auth-middleware', profileError);
    redirect('/login');
  }

  // Check permissions if required
  if (requiredPermissions && requiredPermissions.length > 0) {
    const userRole = profile.role as UserRole;
    const hasPermission = SecurityUtils.hasAnyPermission(userRole, requiredPermissions);

    if (!hasPermission) {
      logger.warn('Insufficient permissions', 'auth-middleware', {
        userId: user.id,
        requiredPermissions,
        userRole,
      });
      redirect('/dashboard?error=insufficient_permissions');
    }
  }

  return { user, profile };
}

// Row Level Security policies
export const RLS_POLICIES = {
  // Users can only access their own data
  USER_ISOLATION: `
    CREATE POLICY "Users can only access their own data" ON invoices
    FOR ALL USING (auth.uid() = user_id);
    
    CREATE POLICY "Users can only access their own projects" ON projects
    FOR ALL USING (auth.uid() = user_id);
    
    CREATE POLICY "Users can only access their own activity logs" ON activity_logs
    FOR ALL USING (auth.uid() = user_id);
  `,

  // Team-based access (for future team features)
  TEAM_ISOLATION: `
    CREATE POLICY "Team members can access team data" ON invoices
    FOR ALL USING (
      auth.uid() = user_id OR 
      EXISTS (
        SELECT 1 FROM team_members 
        WHERE team_id = invoices.team_id 
        AND user_id = auth.uid()
      )
    );
  `,

  // Admin access
  ADMIN_ACCESS: `
    CREATE POLICY "Admins can access all data" ON invoices
    FOR ALL USING (
      EXISTS (
        SELECT 1 FROM profiles 
        WHERE id = auth.uid() 
        AND role = 'admin'
      )
    );
  `,
};

// Session management
export class SessionManager {
  private static instance: SessionManager;
  private activeSessions: Map<string, { userId: string; lastActivity: number }> = new Map();

  private constructor() {
    this.startSessionCleanup();
  }

  public static getInstance(): SessionManager {
    if (!SessionManager.instance) {
      SessionManager.instance = new SessionManager();
    }
    return SessionManager.instance;
  }

  /**
   * Create a new session
   */
  public createSession(userId: string, sessionId: string): void {
    this.activeSessions.set(sessionId, {
      userId,
      lastActivity: Date.now(),
    });

    logger.info('Session created', 'session-manager', { userId, sessionId });
  }

  /**
   * Validate session
   */
  public validateSession(sessionId: string): { valid: boolean; userId?: string } {
    const session = this.activeSessions.get(sessionId);
    
    if (!session) {
      return { valid: false };
    }

    // Check if session has expired
    const now = Date.now();
    if (now - session.lastActivity > SECURITY_CONFIG.SESSION_TIMEOUT) {
      this.activeSessions.delete(sessionId);
      logger.info('Session expired', 'session-manager', { sessionId });
      return { valid: false };
    }

    // Update last activity
    session.lastActivity = now;
    return { valid: true, userId: session.userId };
  }

  /**
   * Destroy session
   */
  public destroySession(sessionId: string): void {
    const session = this.activeSessions.get(sessionId);
    if (session) {
      this.activeSessions.delete(sessionId);
      logger.info('Session destroyed', 'session-manager', { 
        sessionId, 
        userId: session.userId 
      });
    }
  }

  /**
   * Get active sessions for a user
   */
  public getUserSessions(userId: string): string[] {
    const sessions: string[] = [];
    
    for (const [sessionId, session] of this.activeSessions.entries()) {
      if (session.userId === userId) {
        sessions.push(sessionId);
      }
    }
    
    return sessions;
  }

  /**
   * Clean up expired sessions
   */
  private startSessionCleanup(): void {
    setInterval(() => {
      const now = Date.now();
      let cleanedCount = 0;

      for (const [sessionId, session] of this.activeSessions.entries()) {
        if (now - session.lastActivity > SECURITY_CONFIG.SESSION_TIMEOUT) {
          this.activeSessions.delete(sessionId);
          cleanedCount++;
        }
      }

      if (cleanedCount > 0) {
        logger.info(`Cleaned up ${cleanedCount} expired sessions`, 'session-manager');
      }
    }, 5 * 60 * 1000); // Clean up every 5 minutes
  }
}

// Rate limiting
export class RateLimiter {
  private static instance: RateLimiter;
  private attempts: Map<string, { count: number; lastAttempt: number }> = new Map();

  private constructor() {
    this.startCleanup();
  }

  public static getInstance(): RateLimiter {
    if (!RateLimiter.instance) {
      RateLimiter.instance = new RateLimiter();
    }
    return RateLimiter.instance;
  }

  /**
   * Check if request is rate limited
   */
  public isRateLimited(identifier: string): boolean {
    const now = Date.now();
    const attempt = this.attempts.get(identifier);

    if (!attempt) {
      this.attempts.set(identifier, { count: 1, lastAttempt: now });
      return false;
    }

    // Reset if lockout period has passed
    if (now - attempt.lastAttempt > SECURITY_CONFIG.LOCKOUT_DURATION) {
      this.attempts.set(identifier, { count: 1, lastAttempt: now });
      return false;
    }

    // Check if max attempts reached
    if (attempt.count >= SECURITY_CONFIG.MAX_LOGIN_ATTEMPTS) {
      return true;
    }

    // Increment attempt count
    attempt.count++;
    attempt.lastAttempt = now;
    return false;
  }

  /**
   * Reset rate limit for identifier
   */
  public resetRateLimit(identifier: string): void {
    this.attempts.delete(identifier);
  }

  /**
   * Get remaining attempts
   */
  public getRemainingAttempts(identifier: string): number {
    const attempt = this.attempts.get(identifier);
    if (!attempt) return SECURITY_CONFIG.MAX_LOGIN_ATTEMPTS;
    
    return Math.max(0, SECURITY_CONFIG.MAX_LOGIN_ATTEMPTS - attempt.count);
  }

  private startCleanup(): void {
    setInterval(() => {
      const now = Date.now();
      let cleanedCount = 0;

      for (const [identifier, attempt] of this.attempts.entries()) {
        if (now - attempt.lastAttempt > SECURITY_CONFIG.LOCKOUT_DURATION) {
          this.attempts.delete(identifier);
          cleanedCount++;
        }
      }

      if (cleanedCount > 0) {
        logger.info(`Cleaned up ${cleanedCount} expired rate limit entries`, 'rate-limiter');
      }
    }, 5 * 60 * 1000); // Clean up every 5 minutes
  }
}

// Export instances
export const sessionManager = SessionManager.getInstance();
export const rateLimiter = RateLimiter.getInstance();

// Utility functions
export const getCurrentUser = async () => {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  
  if (error || !user) {
    return null;
  }

  return user;
};

export const getUserProfile = async (userId: string) => {
  const supabase = await createClient();
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (error) {
    logger.error('Failed to fetch user profile', 'auth-utils', error);
    return null;
  }

  return profile;
};

export const checkUserPermission = async (userId: string, permission: Permission): Promise<boolean> => {
  const profile = await getUserProfile(userId);
  if (!profile) return false;

  const userRole = profile.role as UserRole;
  return SecurityUtils.hasPermission(userRole, permission);
};
