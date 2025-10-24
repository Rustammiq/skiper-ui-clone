/**
 * Stripe Webhook Handler Edge Function
 * Handles Stripe webhook events for payments and subscriptions
 */

import { createClient } from '@supabase/supabase-js';
import { headers } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { logger } from '@/lib/logger';

// Initialize Supabase client for edge functions
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

// Stripe webhook handler
export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const signature = headers().get('stripe-signature');

    if (!signature) {
      return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
    }

    // Verify webhook signature
    const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
    let event;

    try {
      event = stripe.webhooks.constructEvent(
        body,
        signature,
        process.env.STRIPE_WEBHOOK_SECRET,
      );
    } catch (err) {
      logger.error('Webhook signature verification failed', 'stripe-webhook', err);
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    // Handle different event types
    switch (event.type) {
      case 'payment_intent.succeeded':
        await handlePaymentSuccess(event.data.object);
        break;
      case 'payment_intent.payment_failed':
        await handlePaymentFailure(event.data.object);
        break;
      case 'invoice.payment_succeeded':
        await handleInvoicePaymentSuccess(event.data.object);
        break;
      case 'customer.subscription.created':
        await handleSubscriptionCreated(event.data.object);
        break;
      case 'customer.subscription.updated':
        await handleSubscriptionUpdated(event.data.object);
        break;
      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(event.data.object);
        break;
      default:
        logger.info(`Unhandled event type: ${event.type}`, 'stripe-webhook');
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    logger.error('Stripe webhook error', 'stripe-webhook', error);
    return NextResponse.json({ error: 'Webhook error' }, { status: 500 });
  }
}

async function handlePaymentSuccess(paymentIntent: any) {
  try {
    const { data, error } = await supabase
      .from('payments')
      .update({
        status: 'succeeded',
        stripe_payment_intent_id: paymentIntent.id,
        updated_at: new Date().toISOString(),
      })
      .eq('stripe_payment_intent_id', paymentIntent.id);

    if (error) {
      logger.error('Failed to update payment status', 'stripe-webhook', error);
      return;
    }

    // Update related invoice status
    await supabase
      .from('invoices')
      .update({
        status: 'paid',
        updated_at: new Date().toISOString(),
      })
      .eq('payment_intent_id', paymentIntent.id);

    logger.info('Payment processed successfully', 'stripe-webhook', {
      paymentIntentId: paymentIntent.id,
      amount: paymentIntent.amount,
    });
  } catch (error) {
    logger.error('Error handling payment success', 'stripe-webhook', error);
  }
}

async function handlePaymentFailure(paymentIntent: any) {
  try {
    await supabase
      .from('payments')
      .update({
        status: 'failed',
        failure_reason: paymentIntent.last_payment_error?.message,
        updated_at: new Date().toISOString(),
      })
      .eq('stripe_payment_intent_id', paymentIntent.id);

    logger.info('Payment failed', 'stripe-webhook', {
      paymentIntentId: paymentIntent.id,
      reason: paymentIntent.last_payment_error?.message,
    });
  } catch (error) {
    logger.error('Error handling payment failure', 'stripe-webhook', error);
  }
}

async function handleInvoicePaymentSuccess(invoice: any) {
  try {
    // Handle subscription invoice payment
    await supabase
      .from('subscriptions')
      .update({
        status: 'active',
        current_period_end: new Date(invoice.period_end * 1000).toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('stripe_subscription_id', invoice.subscription);

    logger.info('Subscription invoice paid', 'stripe-webhook', {
      subscriptionId: invoice.subscription,
      amount: invoice.amount_paid,
    });
  } catch (error) {
    logger.error('Error handling subscription payment', 'stripe-webhook', error);
  }
}

async function handleSubscriptionCreated(subscription: any) {
  try {
    await supabase
      .from('subscriptions')
      .insert({
        stripe_subscription_id: subscription.id,
        stripe_customer_id: subscription.customer,
        status: subscription.status,
        current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
        current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
        created_at: new Date().toISOString(),
      });

    logger.info('Subscription created', 'stripe-webhook', {
      subscriptionId: subscription.id,
      customerId: subscription.customer,
    });
  } catch (error) {
    logger.error('Error handling subscription creation', 'stripe-webhook', error);
  }
}

async function handleSubscriptionUpdated(subscription: any) {
  try {
    await supabase
      .from('subscriptions')
      .update({
        status: subscription.status,
        current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
        current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('stripe_subscription_id', subscription.id);

    logger.info('Subscription updated', 'stripe-webhook', {
      subscriptionId: subscription.id,
      status: subscription.status,
    });
  } catch (error) {
    logger.error('Error handling subscription update', 'stripe-webhook', error);
  }
}

async function handleSubscriptionDeleted(subscription: any) {
  try {
    await supabase
      .from('subscriptions')
      .update({
        status: 'cancelled',
        cancelled_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('stripe_subscription_id', subscription.id);

    logger.info('Subscription cancelled', 'stripe-webhook', {
      subscriptionId: subscription.id,
    });
  } catch (error) {
    logger.error('Error handling subscription cancellation', 'stripe-webhook', error);
  }
}
