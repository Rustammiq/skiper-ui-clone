// app/api/demo/trigger-automation/route.ts - Demo endpoint om automatisering te testen

import { NextRequest, NextResponse } from 'next/server';
import { automationEngine } from '@/lib/automation/automation-engine';
import { logger } from '@/utils/helpers/logger';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { triggerType, customerData } = body;

    // Simulate different trigger types
    let triggerData = {
      timestamp: new Date().toISOString(),
      source: 'demo',
      ...customerData,
    };

    let ruleId = '';
    let message = '';

    switch (triggerType) {
      case 'lead':
        ruleId = 'lead-follow-up';
        triggerData = {
          ...triggerData,
          customer: {
            id: `lead-${Date.now()}`,
            name: customerData?.name || 'Demo Lead',
            email: customerData?.email || 'demo@example.com',
            company: customerData?.company || 'Demo Company',
            industry: customerData?.industry || 'Technology',
          },
        };
        message = 'Lead follow-up automatisering getriggerd';
        break;

      case 'payment':
        ruleId = 'invoice-automation';
        triggerData = {
          ...triggerData,
          customerId: customerData?.customerId || 'demo-customer',
          amount: customerData?.amount || 1500,
          currency: 'EUR',
          paymentMethod: 'credit_card',
        };
        message = 'Factuur automatisering getriggerd';
        break;

      case 'email':
        ruleId = 'email-response';
        triggerData = {
          ...triggerData,
          sender: customerData?.sender || 'customer@example.com',
          subject: customerData?.subject || 'Vraag over jullie diensten',
          content: customerData?.content || 'Hallo, ik heb een vraag over jullie CRM systeem.',
          sender_domain: 'example.com',
        };
        message = 'Email response automatisering getriggerd';
        break;

      case 'whatsapp':
        ruleId = 'whatsapp-automation';
        triggerData = {
          ...triggerData,
          phone: customerData?.phone || '+31612345678',
          message: customerData?.message || 'Hallo, ik ben geïnteresseerd in jullie diensten.',
          sender: customerData?.sender || 'Demo User',
        };
        message = 'WhatsApp automatisering getriggerd';
        break;

      default:
        return NextResponse.json(
          { error: 'Invalid trigger type. Supported types: lead, payment, email, whatsapp' },
          { status: 400 },
        );
    }

    // Execute the automation rule
    const execution = await automationEngine.executeRule(ruleId, triggerData);

    logger.info('Demo automation triggered', 'demo-automation', {
      triggerType,
      ruleId,
      executionId: execution.id,
    });

    return NextResponse.json({
      success: true,
      data: {
        message,
        triggerType,
        ruleId,
        executionId: execution.id,
        status: execution.status,
        triggerData,
        results: execution.results,
      },
    });
  } catch (error) {
    logger.error('Demo automation trigger failed', 'demo-automation', error);

    return NextResponse.json(
      {
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'Demo Automation Trigger Endpoint',
    description: 'Use POST to trigger automation rules for testing',
    supportedTriggers: [
      {
        type: 'lead',
        description: 'Trigger lead follow-up automation',
        example: { triggerType: 'lead', customerData: { name: 'John Doe', email: 'john@example.com' } },
      },
      {
        type: 'payment',
        description: 'Trigger invoice automation',
        example: { triggerType: 'payment', customerData: { customerId: 'cust-123', amount: 1500 } },
      },
      {
        type: 'email',
        description: 'Trigger email response automation',
        example: { triggerType: 'email', customerData: { sender: 'customer@example.com', subject: 'Question' } },
      },
      {
        type: 'whatsapp',
        description: 'Trigger WhatsApp automation',
        example: { triggerType: 'whatsapp', customerData: { phone: '+31612345678', message: 'Hello' } },
      },
    ],
  });
}
