/**
 * Centralized API Client
 * Handles all API calls with proper error handling, caching, and authentication
 */

import { createClient } from './supabase/client';
import { logger } from './logger';

export interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  status: number;
}

export interface ApiClientOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  headers?: Record<string, string>;
  body?: any;
  cache?: boolean;
  timeout?: number;
}

/**
 * Generic API client for fetching data from internal API routes
 */
export async function fetchAPI<T = any>(
  route: string,
  options: ApiClientOptions = {},
): Promise<ApiResponse<T>> {
  try {
    const {
      method = 'GET',
      headers = {},
      body,
      cache = true,
      timeout = 10000,
    } = options;

    const url = `/api/${route.replace(/^\/+/, '')}`;

    // Create AbortController for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    const config: RequestInit = {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      signal: controller.signal,
    };

    if (body && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
      config.body = JSON.stringify(body);
    }

    if (!cache) {
      config.cache = 'no-store';
    }

    const response = await fetch(url, config);
    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorText = await response.text();
      logger.error('API request failed', 'api-client', {
        route,
        method,
        status: response.status,
        error: errorText,
      });

      return {
        error: errorText || `HTTP ${response.status}`,
        status: response.status,
      };
    }

    const data = await response.json();

    logger.info('API request successful', 'api-client', {
      route,
      method,
      status: response.status,
    });

    return {
      data,
      status: response.status,
    };
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        logger.error('API request timeout', 'api-client', { route, timeout: options.timeout });
        return {
          error: 'Request timeout',
          status: 408,
        };
      }

      logger.error('API request error', 'api-client', error);
      return {
        error: error.message,
        status: 500,
      };
    }

    return {
      error: 'Unknown error',
      status: 500,
    };
  }
}

/**
 * Supabase database operations
 */
export const dbClient = {
  // Customers
  async getCustomers() {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      logger.error('Failed to fetch customers', 'db-client', error);
      throw error;
    }

    return data;
  },

  async createCustomer(customer: any) {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('customers')
      .insert(customer)
      .select()
      .single();

    if (error) {
      logger.error('Failed to create customer', 'db-client', error);
      throw error;
    }

    return data;
  },

  // Invoices
  async getInvoices() {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('invoices')
      .select(`
        *,
        customers (
          id,
          name,
          email
        )
      `)
      .order('created_at', { ascending: false });

    if (error) {
      logger.error('Failed to fetch invoices', 'db-client', error);
      throw error;
    }

    return data;
  },

  async createInvoice(invoice: any) {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('invoices')
      .insert(invoice)
      .select()
      .single();

    if (error) {
      logger.error('Failed to create invoice', 'db-client', error);
      throw error;
    }

    return data;
  },

  // Quotes
  async getQuotes() {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('quotes')
      .select(`
        *,
        customers (
          id,
          name,
          email
        )
      `)
      .order('created_at', { ascending: false });

    if (error) {
      logger.error('Failed to fetch quotes', 'db-client', error);
      throw error;
    }

    return data;
  },

  async createQuote(quote: any) {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('quotes')
      .insert(quote)
      .select()
      .single();

    if (error) {
      logger.error('Failed to create quote', 'db-client', error);
      throw error;
    }

    return data;
  },

  // Dashboard stats
  async getDashboardStats() {
    const supabase = createClient();

    // Get stats in parallel
    const [customers, invoices, quotes] = await Promise.all([
      supabase.from('customers').select('id', { count: 'exact' }),
      supabase.from('invoices').select('id, status, amount', { count: 'exact' }),
      supabase.from('quotes').select('id, status, amount', { count: 'exact' }),
    ]);

    if (customers.error || invoices.error || quotes.error) {
      logger.error('Failed to fetch dashboard stats', 'db-client', {
        customers: customers.error,
        invoices: invoices.error,
        quotes: quotes.error,
      });
      throw new Error('Failed to fetch dashboard statistics');
    }

    // Calculate metrics
    const totalRevenue = invoices.data?.reduce((sum, inv) => sum + (inv.amount || 0), 0) || 0;
    const pendingInvoices = invoices.data?.filter(inv => inv.status === 'pending').length || 0;
    const acceptedQuotes = quotes.data?.filter(q => q.status === 'accepted').length || 0;

    return {
      customers: customers.count || 0,
      invoices: invoices.count || 0,
      quotes: quotes.count || 0,
      totalRevenue,
      pendingInvoices,
      acceptedQuotes,
    };
  },
};

/**
 * External API integrations
 */
export const externalApiClient = {
  // Stripe
  async createPaymentIntent(amount: number, currency = 'eur') {
    return fetchAPI('/create-checkout-session', {
      method: 'POST',
      body: { amount, currency },
    });
  },

  // Email service
  async sendEmail(to: string, subject: string, html: string) {
    return fetchAPI('/email/send', {
      method: 'POST',
      body: { to, subject, html },
    });
  },

  // WhatsApp service
  async sendWhatsApp(to: string, message: string) {
    return fetchAPI('/whatsapp/send', {
      method: 'POST',
      body: { to, message },
    });
  },
};

/**
 * Cache utilities for API responses
 */
export const apiCache = {
  cache: new Map<string, { data: any; timestamp: number; ttl: number }>(),

  set(key: string, data: any, ttl = 300000) { // 5 minutes default
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl,
    });
  },

  get(key: string) {
    const cached = this.cache.get(key);
    if (!cached) {return null;}

    if (Date.now() - cached.timestamp > cached.ttl) {
      this.cache.delete(key);
      return null;
    }

    return cached.data;
  },

  clear() {
    this.cache.clear();
  },
};
