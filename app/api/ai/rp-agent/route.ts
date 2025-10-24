// app/api/ai/rp-agent/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { CustomerContext, rpAgent, RPRequest } from '@/lib/ai/rp-agent';
import { logger } from '@/utils/helpers/logger';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, ...params } = body;

    if (!rpAgent.isConfigured()) {
      return NextResponse.json(
        { error: 'RP Agent is not configured. Please check your API key.' },
        { status: 503 },
      );
    }

    switch (action) {
      case 'generate_response':
        const rpRequest: RPRequest = params as RPRequest;

        if (!rpRequest.type || !rpRequest.customer) {
          return NextResponse.json(
            { error: 'Missing required fields: type and customer' },
            { status: 400 },
          );
        }

        const response = await rpAgent.generateResponse(rpRequest);
        return NextResponse.json({
          success: true,
          data: response,
        });

      case 'analyze_message':
        const { message, customer } = params;

        if (!message) {
          return NextResponse.json(
            { error: 'Missing required field: message' },
            { status: 400 },
          );
        }

        const analysis = await rpAgent.analyzeMessage(message, customer);
        return NextResponse.json({
          success: true,
          data: analysis,
        });

      case 'generate_bulk_responses':
        const { requests } = params;

        if (!Array.isArray(requests) || requests.length === 0) {
          return NextResponse.json(
            { error: 'Missing or invalid requests array' },
            { status: 400 },
          );
        }

        const responses = await rpAgent.generateBulkResponses(requests);
        return NextResponse.json({
          success: true,
          data: responses,
        });

      case 'get_capabilities':
        return NextResponse.json({
          success: true,
          data: {
            configured: rpAgent.isConfigured(),
            capabilities: rpAgent.getCapabilities(),
          },
        });

      default:
        return NextResponse.json(
          { error: 'Invalid action. Supported actions: generate_response, analyze_message, generate_bulk_responses, get_capabilities' },
          { status: 400 },
        );
    }
  } catch (error) {
    logger.error('RP Agent API error', 'rp-agent-api', error);

    return NextResponse.json(
      {
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    );
  }
}

// GET endpoint voor capabilities check
export async function GET() {
  try {
    return NextResponse.json({
      success: true,
      data: {
        configured: rpAgent.isConfigured(),
        capabilities: rpAgent.getCapabilities(),
        description: 'RP Agent voor CRM automatisering - automatische response generatie en bericht analyse',
      },
    });
  } catch (error) {
    logger.error('RP Agent GET error', 'rp-agent-api', error);

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}
