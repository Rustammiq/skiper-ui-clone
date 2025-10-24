/**
 * Authentication Session Helpers
 * Utilities for getting current user session and profile data
 */

import { createClient } from '../supabase/client';
import { User } from '@/types/user';
import { logger } from '../logger';

export interface SessionUser extends User {
  id: string;
  email: string;
  name?: string;
  avatar_url?: string;
  role?: string;
  created_at: string;
  updated_at: string;
}

/**
 * Get the current authenticated user session
 * Returns null if not authenticated
 */
export async function getUser(): Promise<SessionUser | null> {
  try {
    const supabase = createClient();

    const { data: { user }, error } = await supabase.auth.getUser();

    if (error) {
      logger.error('Error getting user session', 'auth-session', error);
      return null;
    }

    if (!user) {
      return null;
    }

    // Get additional profile data
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (profileError && profileError.code !== 'PGRST116') { // PGRST116 = not found
      logger.error('Error getting user profile', 'auth-session', profileError);
    }

    return {
      id: user.id,
      email: user.email!,
      name: profile?.name || user.user_metadata?.name || user.email?.split('@')[0],
      avatar_url: profile?.avatar_url || user.user_metadata?.avatar_url,
      role: profile?.role || 'user',
      created_at: user.created_at,
      updated_at: user.updated_at || user.created_at,
    };
  } catch (error) {
    logger.error('Unexpected error in getUser', 'auth-session', error);
    return null;
  }
}

/**
 * Get the current user ID only (faster than getUser)
 */
export async function getUserId(): Promise<string | null> {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    return user?.id || null;
  } catch (error) {
    logger.error('Error getting user ID', 'auth-session', error);
    return null;
  }
}

/**
 * Check if user is authenticated
 */
export async function isAuthenticated(): Promise<boolean> {
  const user = await getUser();
  return user !== null;
}

/**
 * Require authentication - throws error if not authenticated
 */
export async function requireAuth(): Promise<SessionUser> {
  const user = await getUser();

  if (!user) {
    throw new Error('Authentication required');
  }

  return user;
}

/**
 * Get user profile data with fallback to user metadata
 */
export async function getUserProfile(userId?: string): Promise<SessionUser | null> {
  try {
    const supabase = createClient();

    if (!userId) {
      const user = await getUser();
      if (!user) {return null;}
      userId = user.id;
    }

    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') { // Not found
        return null;
      }
      logger.error('Error getting user profile', 'auth-session', error);
      return null;
    }

    return profile as SessionUser;
  } catch (error) {
    logger.error('Unexpected error in getUserProfile', 'auth-session', error);
    return null;
  }
}
