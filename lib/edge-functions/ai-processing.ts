/**
 * AI Processing Edge Function
 * Handles AI-powered content generation, analysis, and optimization
 */

import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';
import { logger } from '@/lib/logger';
import { SecurityUtils } from '@/lib/security';

// Initialize Supabase client for edge functions
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

// AI Processing Edge Function
export async function POST(request: NextRequest) {
  try {
    const { action, data, userId } = await request.json();

    // Validate request
    if (!userId || !action) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Rate limiting check
    const rateLimitKey = `ai_processing_${userId}`;
    const isRateLimited = await checkRateLimit(rateLimitKey);

    if (isRateLimited) {
      return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });
    }

    // Process AI request based on action
    let result;
    switch (action) {
      case 'generate_content':
        result = await processContentGeneration(data, userId);
        break;
      case 'analyze_data':
        result = await processDataAnalysis(data, userId);
        break;
      case 'optimize_text':
        result = await processTextOptimization(data, userId);
        break;
      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    // Log activity
    await supabase
      .from('activity_logs')
      .insert({
        user_id: userId,
        action: `ai_${action}`,
        entity_type: 'ai_processing',
        entity_id: result.id,
        description: `AI processing completed for ${action}`,
        metadata: { result: result.summary },
      });

    return NextResponse.json({ success: true, result });
  } catch (error) {
    logger.error('AI processing error', 'ai-edge-function', error);
    return NextResponse.json({ error: 'Processing failed' }, { status: 500 });
  }
}

async function processContentGeneration(data: any, userId: string) {
  // Implement content generation logic
  const { prompt, type, context } = data;

  // Call AI service
  const aiResponse = await fetch('/api/ai/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, type, context }),
  });

  const result = await aiResponse.json();

  return {
    id: SecurityUtils.generateSecureToken(),
    type: 'content_generation',
    input: { prompt, type, context },
    output: result.content,
    summary: `Generated ${type} content`,
    created_at: new Date().toISOString(),
  };
}

async function processDataAnalysis(data: any, userId: string) {
  // Implement data analysis logic
  const { dataset, analysisType } = data;

  // Call AI service for analysis
  const aiResponse = await fetch('/api/ai/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ dataset, analysisType }),
  });

  const result = await aiResponse.json();

  return {
    id: SecurityUtils.generateSecureToken(),
    type: 'data_analysis',
    input: { dataset: dataset.length, analysisType },
    output: result.analysis,
    summary: `Completed ${analysisType} analysis`,
    created_at: new Date().toISOString(),
  };
}

async function processTextOptimization(data: any, userId: string) {
  // Implement text optimization logic
  const { text, optimizationType } = data;

  // Call AI service for optimization
  const aiResponse = await fetch('/api/ai/optimize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, optimizationType }),
  });

  const result = await aiResponse.json();

  return {
    id: SecurityUtils.generateSecureToken(),
    type: 'text_optimization',
    input: { text: text.length, optimizationType },
    output: result.optimizedText,
    summary: `Optimized text for ${optimizationType}`,
    created_at: new Date().toISOString(),
  };
}

async function checkRateLimit(key: string): Promise<boolean> {
  // Implement rate limiting logic
  const { data } = await supabase
    .from('rate_limits')
    .select('count, last_request')
    .eq('key', key)
    .single();

  const now = Date.now();
  const oneHour = 60 * 60 * 1000;

  if (!data) {
    // First request
    await supabase
      .from('rate_limits')
      .insert({ key, count: 1, last_request: now });
    return false;
  }

  if (now - data.last_request > oneHour) {
    // Reset counter
    await supabase
      .from('rate_limits')
      .update({ count: 1, last_request: now })
      .eq('key', key);
    return false;
  }

  if (data.count >= 100) { // 100 requests per hour
    return true;
  }

  // Increment counter
  await supabase
    .from('rate_limits')
    .update({ count: data.count + 1, last_request: now })
    .eq('key', key);

  return false;
}
