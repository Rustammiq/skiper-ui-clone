// app/api/webhooks/automation/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { automationEngine } from '@/lib/automation/automation-engine';
import { logger } from '@/utils/helpers/logger';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { trigger, data, ruleId } = body;

    // Validate webhook signature if needed
    const signature = request.headers.get('x-webhook-signature');
    if (process.env.WEBHOOK_SECRET && signature) {
      // In a real implementation, verify the webhook signature
      // const expectedSignature = crypto
      //   .createHmac('sha256', process.env.WEBHOOK_SECRET)
      //   .update(JSON.stringify(body))
      //   .digest('hex');
      // if (signature !== expectedSignature) {
      //   return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
      // }
    }

    logger.info('Webhook received', 'automation-webhook', { trigger, ruleId });

    // If specific rule ID is provided, execute that rule
    if (ruleId) {
      const execution = await automationEngine.executeRule(ruleId, data || {});
      return NextResponse.json({
        success: true,
        data: {
          executionId: execution.id,
          status: execution.status,
          message: 'Rule executed successfully',
        },
      });
    }

    // Otherwise, find rules that match the trigger
    const rules = automationEngine.getRules().filter(rule => rule.enabled && rule.trigger.type === trigger,
    );

    if (rules.length === 0) {
      return NextResponse.json({
        success: true,
        data: {
          message: 'No matching rules found for trigger',
          trigger,
          rulesExecuted: 0,
        },
      });
    }

    // Execute all matching rules
    const executions = [];
    for (const rule of rules) {
      try {
        const execution = await automationEngine.executeRule(rule.id, data || {});
        executions.push({
          ruleId: rule.id,
          ruleName: rule.name,
          executionId: execution.id,
          status: execution.status,
        });
      } catch (error) {
        logger.error(`Failed to execute rule ${rule.id}`, 'automation-webhook', error);
        executions.push({
          ruleId: rule.id,
          ruleName: rule.name,
          status: 'failed',
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        message: 'Webhook processed successfully',
        trigger,
        rulesExecuted: executions.length,
        executions,
      },
    });
  } catch (error) {
    logger.error('Webhook processing error', 'automation-webhook', error);

    return NextResponse.json(
      {
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    );
  }
}

// GET endpoint for webhook verification
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const challenge = searchParams.get('challenge');

  if (challenge) {
    // Webhook verification challenge
    return NextResponse.json({ challenge });
  }

  return NextResponse.json({
    message: 'Automation webhook endpoint',
    status: 'active',
    supportedTriggers: [
      'email_received',
      'form_submitted',
      'invoice_created',
      'payment_received',
      'lead_created',
      'schedule',
      'webhook',
    ],
  });
}
