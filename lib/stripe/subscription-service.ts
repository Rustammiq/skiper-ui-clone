/**
 * SaaS Subscription Management Service
 * Handles Stripe subscriptions, billing, and plan management
 */

import { stripe } from '../stripe';
import { supabaseAdmin } from '../supabase/admin';
import { logger } from '../logger';

export interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  price: {
    monthly: number;
    yearly: number;
  };
  features: string[];
  limits: {
    customers: number;
    quotes: number;
    invoices: number;
    projects: number;
    aiRequests: number;
  };
  stripePriceIds: {
    monthly: string;
    yearly: string;
  };
}

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'free',
    name: 'Free',
    description: 'Perfect for getting started',
    price: { monthly: 0, yearly: 0 },
    features: [
      'Up to 50 customers',
      '100 quotes & invoices',
      '25 projects',
      '1,000 AI requests/month',
      'Basic support',
    ],
    limits: {
      customers: 50,
      quotes: 100,
      invoices: 100,
      projects: 25,
      aiRequests: 1000,
    },
    stripePriceIds: {
      monthly: '',
      yearly: '',
    },
  },
  {
    id: 'starter',
    name: 'Starter',
    description: 'For growing businesses',
    price: { monthly: 29, yearly: 290 },
    features: [
      'Up to 500 customers',
      'Unlimited quotes & invoices',
      '100 projects',
      '10,000 AI requests/month',
      'Email support',
      'Advanced analytics',
    ],
    limits: {
      customers: 500,
      quotes: -1, // unlimited
      invoices: -1,
      projects: 100,
      aiRequests: 10000,
    },
    stripePriceIds: {
      monthly: process.env.STRIPE_STARTER_MONTHLY_PRICE_ID || '',
      yearly: process.env.STRIPE_STARTER_YEARLY_PRICE_ID || '',
    },
  },
  {
    id: 'professional',
    name: 'Professional',
    description: 'For professional teams',
    price: { monthly: 99, yearly: 990 },
    features: [
      'Unlimited customers',
      'Unlimited quotes & invoices',
      'Unlimited projects',
      '50,000 AI requests/month',
      'Priority support',
      'Custom integrations',
      'Advanced reporting',
    ],
    limits: {
      customers: -1,
      quotes: -1,
      invoices: -1,
      projects: -1,
      aiRequests: 50000,
    },
    stripePriceIds: {
      monthly: process.env.STRIPE_PROFESSIONAL_MONTHLY_PRICE_ID || '',
      yearly: process.env.STRIPE_PROFESSIONAL_YEARLY_PRICE_ID || '',
    },
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    description: 'For large organizations',
    price: { monthly: 299, yearly: 2990 },
    features: [
      'Everything in Professional',
      'Unlimited AI requests',
      'Dedicated support',
      'Custom SLA',
      'On-premise deployment option',
      'Advanced security features',
    ],
    limits: {
      customers: -1,
      quotes: -1,
      invoices: -1,
      projects: -1,
      aiRequests: -1,
    },
    stripePriceIds: {
      monthly: process.env.STRIPE_ENTERPRISE_MONTHLY_PRICE_ID || '',
      yearly: process.env.STRIPE_ENTERPRISE_YEARLY_PRICE_ID || '',
    },
  },
];

export class SubscriptionService {
  /**
   * Create or update a subscription in Stripe
   */
  static async createSubscription(
    userId: string,
    planId: string,
    billingCycle: 'monthly' | 'yearly' = 'monthly',
    paymentMethodId?: string,
  ) {
    try {
      const plan = SUBSCRIPTION_PLANS.find(p => p.id === planId);
      if (!plan) {
        throw new Error(`Invalid plan: ${planId}`);
      }

      // Get or create Stripe customer
      let customer;
      const existingSub = await this.getUserSubscription(userId);

      if (existingSub?.stripe_customer_id) {
        customer = await stripe.customers.retrieve(existingSub.stripe_customer_id);
      } else {
        // Get user data for customer creation
        const { data: userData } = await supabaseAdmin
          .from('users')
          .select('email, name')
          .eq('id', userId)
          .single();

        if (!userData) {
          throw new Error('User not found');
        }

        customer = await stripe.customers.create({
          email: userData.email,
          name: userData.name,
          metadata: { userId },
        });
      }

      // Create subscription in Stripe
      const priceId = plan.stripePriceIds[billingCycle];
      if (!priceId) {
        throw new Error(`Price ID not configured for plan ${planId} (${billingCycle})`);
      }

      const subscriptionData: any = {
        customer: customer.id,
        items: [{ price: priceId }],
        metadata: {
          userId,
          planId,
          billingCycle,
        },
      };

      if (paymentMethodId) {
        subscriptionData.default_payment_method = paymentMethodId;
      }

      const subscription = await stripe.subscriptions.create(subscriptionData);

      // Update database
      await supabaseAdmin
        .from('subscriptions')
        .upsert({
          user_id: userId,
          stripe_subscription_id: subscription.id,
          stripe_customer_id: customer.id,
          plan_name: planId,
          plan_type: billingCycle,
          status: subscription.status,
          current_period_start: new Date(subscription.current_period_start * 1000),
          current_period_end: new Date(subscription.current_period_end * 1000),
          usage_limits: plan.limits,
          updated_at: new Date(),
        });

      logger.info('Subscription created', 'subscription-service', {
        userId,
        planId,
        subscriptionId: subscription.id,
      });

      return {
        subscription,
        plan,
        customer,
      };
    } catch (error) {
      logger.error('Failed to create subscription', 'subscription-service', { error, userId, planId });
      throw error;
    }
  }

  /**
   * Update user subscription
   */
  static async updateSubscription(
    userId: string,
    newPlanId: string,
    newBillingCycle?: 'monthly' | 'yearly',
  ) {
    try {
      const currentSub = await this.getUserSubscription(userId);
      if (!currentSub) {
        throw new Error('No active subscription found');
      }

      const newPlan = SUBSCRIPTION_PLANS.find(p => p.id === newPlanId);
      if (!newPlan) {
        throw new Error(`Invalid plan: ${newPlanId}`);
      }

      const billingCycle = newBillingCycle || currentSub.plan_type;
      const newPriceId = newPlan.stripePriceIds[billingCycle];

      // Update Stripe subscription
      const subscription = await stripe.subscriptions.retrieve(currentSub.stripe_subscription_id);
      await stripe.subscriptions.update(subscription.id, {
        items: [{
          id: subscription.items.data[0].id,
          price: newPriceId,
        }],
        metadata: {
          userId,
          planId: newPlanId,
          billingCycle,
        },
      });

      // Update database
      await supabaseAdmin
        .from('subscriptions')
        .update({
          plan_name: newPlanId,
          plan_type: billingCycle,
          usage_limits: newPlan.limits,
          updated_at: new Date(),
        })
        .eq('user_id', userId);

      logger.info('Subscription updated', 'subscription-service', {
        userId,
        oldPlan: currentSub.plan_name,
        newPlan: newPlanId,
      });

      return { subscription, plan: newPlan };
    } catch (error) {
      logger.error('Failed to update subscription', 'subscription-service', { error, userId, newPlanId });
      throw error;
    }
  }

  /**
   * Cancel subscription
   */
  static async cancelSubscription(userId: string, cancelAtPeriodEnd: boolean = true) {
    try {
      const currentSub = await this.getUserSubscription(userId);
      if (!currentSub) {
        throw new Error('No active subscription found');
      }

      await stripe.subscriptions.update(currentSub.stripe_subscription_id, {
        cancel_at_period_end: cancelAtPeriodEnd,
      });

      // Update database
      await supabaseAdmin
        .from('subscriptions')
        .update({
          cancel_at_period_end: cancelAtPeriodEnd,
          updated_at: new Date(),
        })
        .eq('user_id', userId);

      logger.info('Subscription cancelled', 'subscription-service', {
        userId,
        cancelAtPeriodEnd,
        subscriptionId: currentSub.stripe_subscription_id,
      });

      return { success: true };
    } catch (error) {
      logger.error('Failed to cancel subscription', 'subscription-service', { error, userId });
      throw error;
    }
  }

  /**
   * Get user subscription details
   */
  static async getUserSubscription(userId: string) {
    try {
      const { data, error } = await supabaseAdmin
        .from('subscriptions')
        .select('*')
        .eq('user_id', userId)
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
        throw error;
      }

      return data;
    } catch (error) {
      logger.error('Failed to get user subscription', 'subscription-service', { error, userId });
      throw error;
    }
  }

  /**
   * Check if user can perform action based on subscription limits
   */
  static async checkUsageLimit(userId: string, resourceType: keyof SubscriptionPlan['limits']) {
    try {
      const subscription = await this.getUserSubscription(userId);

      // If no subscription, use free tier limits
      const limits = subscription?.usage_limits || SUBSCRIPTION_PLANS[0].limits;
      const limit = limits[resourceType];

      if (limit === -1) {return true;} // Unlimited

      // Check current usage via database function
      const { data, error } = await supabaseAdmin
        .rpc('check_subscription_limits', {
          user_uuid: userId,
          resource_type: resourceType,
        });

      if (error) {throw error;}

      return data as boolean;
    } catch (error) {
      logger.error('Failed to check usage limit', 'subscription-service', { error, userId, resourceType });
      return false; // Fail safe - deny access if check fails
    }
  }

  /**
   * Get subscription plans for frontend
   */
  static getAvailablePlans() {
    return SUBSCRIPTION_PLANS.map(plan => ({
      ...plan,
      stripePriceIds: undefined, // Don't expose to frontend
    }));
  }

  /**
   * Handle Stripe webhook events
   */
  static async handleWebhookEvent(event: any) {
    try {
      const { type, data } = event;

      switch (type) {
        case 'customer.subscription.created':
        case 'customer.subscription.updated':
          await this.handleSubscriptionChange(data.object);
          break;

        case 'customer.subscription.deleted':
          await this.handleSubscriptionCancellation(data.object);
          break;

        case 'invoice.payment_succeeded':
          await this.handlePaymentSuccess(data.object);
          break;

        case 'invoice.payment_failed':
          await this.handlePaymentFailure(data.object);
          break;

        default:
          logger.info('Unhandled webhook event', 'subscription-service', { type });
      }
    } catch (error) {
      logger.error('Failed to handle webhook event', 'subscription-service', { error, eventType: event.type });
      throw error;
    }
  }

  private static async handleSubscriptionChange(subscription: any) {
    const { userId } = subscription.metadata;

    await supabaseAdmin
      .from('subscriptions')
      .update({
        status: subscription.status,
        current_period_start: new Date(subscription.current_period_start * 1000),
        current_period_end: new Date(subscription.current_period_end * 1000),
        cancel_at_period_end: subscription.cancel_at_period_end,
        updated_at: new Date(),
      })
      .eq('stripe_subscription_id', subscription.id);

    logger.info('Subscription updated via webhook', 'subscription-service', {
      userId,
      subscriptionId: subscription.id,
      status: subscription.status,
    });
  }

  private static async handleSubscriptionCancellation(subscription: any) {
    const { userId } = subscription.metadata;

    await supabaseAdmin
      .from('subscriptions')
      .update({
        status: 'canceled',
        updated_at: new Date(),
      })
      .eq('stripe_subscription_id', subscription.id);

    logger.info('Subscription cancelled via webhook', 'subscription-service', {
      userId,
      subscriptionId: subscription.id,
    });
  }

  private static async handlePaymentSuccess(invoice: any) {
    // Handle successful payments (could trigger usage resets, etc.)
    logger.info('Payment succeeded', 'subscription-service', {
      invoiceId: invoice.id,
      customerId: invoice.customer,
    });
  }

  private static async handlePaymentFailure(invoice: any) {
    // Handle failed payments (could downgrade plans, send notifications, etc.)
    logger.error('Payment failed', 'subscription-service', {
      invoiceId: invoice.id,
      customerId: invoice.customer,
    });
  }
}

export default SubscriptionService;
