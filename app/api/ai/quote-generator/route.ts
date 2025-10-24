// app/api/ai/quote-generator/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { quoteGenerator } from '@/lib/ai/quote-generator';
import { logger } from '@/utils/helpers/logger';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, ...params } = body;

    switch (action) {
      case 'generate_quote':
        const quoteRequest = params;
        
        if (!quoteRequest.title && !quoteRequest.audioTranscript && !quoteRequest.description) {
          return NextResponse.json(
            { error: 'At least one of: title, audioTranscript, or description is required' },
            { status: 400 }
          );
        }

        const quote = await quoteGenerator.generateQuote(quoteRequest);
        return NextResponse.json({
          success: true,
          data: quote
        });

      case 'analyze_audio':
        const { audioTranscript } = params;
        
        if (!audioTranscript) {
          return NextResponse.json(
            { error: 'audioTranscript is required' },
            { status: 400 }
          );
        }

        // Simulate audio analysis
        const analysis = {
          suggestedTitle: 'Project gebaseerd op spraakopname',
          description: audioTranscript,
          requirements: ['responsive', 'mobiel'],
          category: 'web-development',
          confidence: 0.8
        };

        return NextResponse.json({
          success: true,
          data: analysis
        });

      case 'analyze_images':
        const { images } = params;
        
        if (!images || !Array.isArray(images)) {
          return NextResponse.json(
            { error: 'images array is required' },
            { status: 400 }
          );
        }

        // Simulate image analysis
        const imageAnalysis = {
          detectedElements: ['website', 'design', 'layout'],
          suggestedRequirements: ['responsive', 'modern-design'],
          confidence: 0.7
        };

        return NextResponse.json({
          success: true,
          data: imageAnalysis
        });

      default:
        return NextResponse.json(
          { error: 'Invalid action. Supported actions: generate_quote, analyze_audio, analyze_images' },
          { status: 400 }
        );
    }

  } catch (error) {
    logger.error('Quote generator API error', 'quote-generator-api', error);

    return NextResponse.json(
      {
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    success: true,
    data: {
      description: 'AI-powered quote generator with voice recognition and image analysis',
      capabilities: [
        'Voice-to-text quote generation',
        'Image analysis for requirements',
        'AI-powered pricing calculation',
        'Automatic quote formatting',
        'PDF generation ready'
      ],
      supportedInputs: [
        'Audio transcripts',
        'Images (base64 encoded)',
        'Text descriptions',
        'Customer information'
      ]
    }
  });
}
