// app/api/webhooks/github/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { Webhooks } from '@octokit/webhooks';
import { prAgent, PRContext } from '@/lib/ai/pr-agent';
import { logger } from '@/utils/helpers/logger';

const webhooks = new Webhooks({
  secret: process.env.GITHUB_WEBHOOK_SECRET || 'your-webhook-secret',
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const signature = request.headers.get('x-hub-signature-256') || '';
    const eventName = request.headers.get('x-github-event') || '';

    // Verify webhook signature
    if (process.env.GITHUB_WEBHOOK_SECRET) {
      try {
        await webhooks.verify(body, signature);
      } catch (error) {
        logger.error('Webhook signature verification failed', 'github-webhook', error);
        return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
      }
    }

    const payload = JSON.parse(body);

    logger.info('GitHub webhook received', 'github-webhook', {
      event: eventName,
      action: payload.action,
      repo: payload.repository?.full_name,
    });

    // Handle different GitHub events
    switch (eventName) {
      case 'pull_request':
        await handlePullRequestEvent(payload);
        break;

      case 'pull_request_review':
        await handlePullRequestReviewEvent(payload);
        break;

      case 'issue_comment':
        await handleIssueCommentEvent(payload);
        break;

      default:
        logger.info('Unhandled GitHub event', 'github-webhook', { event: eventName });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    logger.error('GitHub webhook error', 'github-webhook', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}

async function handlePullRequestEvent(payload: any) {
  const { action, pull_request, repository } = payload;

  if (!pull_request || !repository) {
    logger.warn('Invalid pull request payload', 'github-webhook');
    return;
  }

  const context: PRContext = {
    owner: repository.owner.login,
    repo: repository.name,
    pull_number: pull_request.number,
    title: pull_request.title,
    body: pull_request.body,
    head: pull_request.head,
    base: pull_request.base,
    user: pull_request.user,
    requested_reviewers: pull_request.requested_reviewers,
  };

  logger.info('Processing PR event', 'github-webhook', {
    action,
    pr: context.pull_number,
    repo: `${context.owner}/${context.repo}`,
  });

  // Handle different PR actions
  switch (action) {
    case 'opened':
    case 'reopened':
    case 'ready_for_review':
      await handlePROpened(context);
      break;

    case 'synchronize':
      await handlePRUpdated(context);
      break;

    case 'closed':
      await handlePRClosed(context);
      break;

    default:
      logger.info('Unhandled PR action', 'github-webhook', { action });
  }
}

async function handlePROpened(context: PRContext) {
  try {
    if (!prAgent.isConfigured()) {
      logger.warn('PR Agent not configured, skipping auto-review', 'github-webhook');
      return;
    }

    // Generate PR description if missing
    if (!context.body || context.body.trim().length < 10) {
      logger.info('Generating PR description', 'github-webhook', {
        pr: context.pull_number,
        repo: `${context.owner}/${context.repo}`,
      });

      const description = await prAgent.describePR(context);

      // Update PR with generated description
      const octokit = prAgent.getOctokit();
      if (octokit) {
        await octokit.pulls.update({
          owner: context.owner,
          repo: context.repo,
          pull_number: context.pull_number,
          body: description,
        });
      }
    }

    // Generate and post review
    logger.info('Generating PR review', 'github-webhook', {
      pr: context.pull_number,
      repo: `${context.owner}/${context.repo}`,
    });

    const review = await prAgent.generateReview(context);
    await prAgent.postReview(context, review);
  } catch (error) {
    logger.error('Failed to handle PR opened event', 'github-webhook', error);
  }
}

async function handlePRUpdated(context: PRContext) {
  try {
    if (!prAgent.isConfigured()) {
      return;
    }

    // Quick analysis for updated PRs
    const analysis = await prAgent.analyzePR(context);

    if (analysis.overall_score < 70) {
      logger.info('PR quality decreased, posting reminder', 'github-webhook', {
        pr: context.pull_number,
        score: analysis.overall_score,
      });

      // Post a comment about quality concerns
      const octokit = prAgent.getOctokit();
      if (octokit) {
        await octokit.issues.createComment({
          owner: context.owner,
          repo: context.repo,
          issue_number: context.pull_number,
          body: `⚠️ **PR Quality Check**

De code kwaliteit is gedaald naar ${analysis.overall_score}/100. Overweeg de volgende verbeteringen:

${analysis.recommendations.slice(0, 3).map(r => `• ${r}`).join('\n')}

Bekijk de volledige analyse voor meer details.`,
        });
      }
    }
  } catch (error) {
    logger.error('Failed to handle PR updated event', 'github-webhook', error);
  }
}

async function handlePRClosed(context: PRContext) {
  try {
    // Log PR closure for analytics
    logger.info('PR closed', 'github-webhook', {
      pr: context.pull_number,
      repo: `${context.owner}/${context.repo}`,
      merged: context.head?.sha === context.base?.sha, // This is a simplification
    });
  } catch (error) {
    logger.error('Failed to handle PR closed event', 'github-webhook', error);
  }
}

async function handlePullRequestReviewEvent(payload: any) {
  const { action, review, pull_request, repository } = payload;

  if (action === 'submitted' && review) {
    logger.info('PR review submitted', 'github-webhook', {
      pr: pull_request.number,
      reviewer: review.user.login,
      state: review.state,
    });
  }
}

async function handleIssueCommentEvent(payload: any) {
  const { action, comment, issue, repository } = payload;

  // Only handle PR comments (issues with pull_request key)
  if (!issue.pull_request) {
    return;
  }

  if (action === 'created' && comment) {
    const commentBody = comment.body.toLowerCase();

    // Check for PR Agent commands
    if (commentBody.includes('/review') || commentBody.includes('/analyze')) {
      logger.info('PR Agent command detected', 'github-webhook', {
        pr: issue.number,
        command: commentBody,
        user: comment.user.login,
      });

      const context: PRContext = {
        owner: repository.owner.login,
        repo: repository.name,
        pull_number: issue.number,
        title: issue.title,
        user: issue.user,
        head: issue.head?.ref || 'main',
        base: issue.base?.ref || 'main',
      };

      try {
        if (commentBody.includes('/review')) {
          const review = await prAgent.generateReview(context);
          await prAgent.postReview(context, review);
        } else if (commentBody.includes('/analyze')) {
          const analysis = await prAgent.analyzePR(context);

          const octokit = prAgent.getOctokit();
          if (octokit) {
            await octokit.issues.createComment({
              owner: context.owner,
              repo: context.repo,
              issue_number: context.pull_number,
              body: `## 📊 PR Analyse

**Overall Score:** ${analysis.overall_score}/100

**Samenvatting:** ${analysis.summary}

**Sterktes:**
${analysis.strengths.map(s => `✅ ${s}`).join('\n')}

**Zorgen:**
${analysis.concerns.map(c => `⚠️ ${c}`).join('\n')}

**Aanbevelingen:**
${analysis.recommendations.map(r => `💡 ${r}`).join('\n')}`,
            });
          }
        }
      } catch (error) {
        logger.error('Failed to handle PR Agent command', 'github-webhook', error);
      }
    }
  }
}
