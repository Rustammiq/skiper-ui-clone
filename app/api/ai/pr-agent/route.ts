// app/api/ai/pr-agent/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prAgent, PRContext } from '@/lib/ai/pr-agent';
import { logger } from '@/utils/helpers/logger';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, ...params } = body;

    if (!prAgent.isConfigured()) {
      return NextResponse.json(
        { error: 'PR Agent is not configured. Please check your GitHub token and AI API key.' },
        { status: 503 },
      );
    }

    switch (action) {
      case 'analyze_pr':
        const { owner, repo, pull_number } = params;

        if (!owner || !repo || !pull_number) {
          return NextResponse.json(
            { error: 'Missing required fields: owner, repo, pull_number' },
            { status: 400 },
          );
        }

        const context: PRContext = { owner, repo, pull_number, ...params };
        const analysis = await prAgent.analyzePR(context);

        return NextResponse.json({
          success: true,
          data: analysis,
        });

      case 'generate_review':
        const reviewContext: PRContext = params as PRContext;

        if (!reviewContext.owner || !reviewContext.repo || !reviewContext.pull_number) {
          return NextResponse.json(
            { error: 'Missing required fields: owner, repo, pull_number' },
            { status: 400 },
          );
        }

        const review = await prAgent.generateReview(reviewContext);

        return NextResponse.json({
          success: true,
          data: review,
        });

      case 'post_review':
        const postContext: PRContext = params.context;
        const postReview = params.review;

        if (!postContext || !postReview) {
          return NextResponse.json(
            { error: 'Missing required fields: context and review' },
            { status: 400 },
          );
        }

        await prAgent.postReview(postContext, postReview);

        return NextResponse.json({
          success: true,
          message: 'Review posted to GitHub successfully',
        });

      case 'describe_pr':
        const describeContext: PRContext = params as PRContext;

        if (!describeContext.owner || !describeContext.repo || !describeContext.pull_number) {
          return NextResponse.json(
            { error: 'Missing required fields: owner, repo, pull_number' },
            { status: 400 },
          );
        }

        const description = await prAgent.describePR(describeContext);

        return NextResponse.json({
          success: true,
          data: { description },
        });

      case 'get_pr_data':
        const dataContext: PRContext = params as PRContext;

        if (!dataContext.owner || !dataContext.repo || !dataContext.pull_number) {
          return NextResponse.json(
            { error: 'Missing required fields: owner, repo, pull_number' },
            { status: 400 },
          );
        }

        const prData = await prAgent.getPRData(dataContext);

        return NextResponse.json({
          success: true,
          data: prData,
        });

      default:
        return NextResponse.json(
          {
            error: 'Invalid action. Supported actions: analyze_pr, generate_review, post_review, describe_pr, get_pr_data',
          },
          { status: 400 },
        );
    }
  } catch (error) {
    logger.error('PR Agent API error', 'pr-agent-api', error);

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
        configured: prAgent.isConfigured(),
        capabilities: prAgent.getCapabilities(),
        description: 'PR Agent voor AI-powered code reviews - automatische PR analyse en reviews',
      },
    });
  } catch (error) {
    logger.error('PR Agent GET error', 'pr-agent-api', error);

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}
