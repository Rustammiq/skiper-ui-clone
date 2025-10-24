// lib/ai/rp-agent.ts - Response Agent voor CRM automatisering

import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';
import { logger } from '../../utils/helpers/logger';

export interface CustomerContext {
  id: string;
  name: string;
  email: string;
  company?: string;
  industry?: string;
  previousInteractions?: Array<{
    date: string;
    type: 'email' | 'call' | 'meeting' | 'quote' | 'invoice';
    summary: string;
    sentiment?: 'positive' | 'neutral' | 'negative';
  }>;
  preferences?: {
    communicationStyle?: 'formal' | 'casual' | 'technical';
    preferredLanguage?: string;
    responseTime?: 'immediate' | 'same_day' | 'next_business_day';
  };
}

export interface RPRequest {
  type: 'email_reply' | 'follow_up' | 'sales_pitch' | 'complaint_response' | 'thank_you' | 'reminder';
  customer: CustomerContext;
  context?: {
    originalMessage?: string;
    productService?: string;
    urgency?: 'low' | 'medium' | 'high';
    tone?: 'professional' | 'friendly' | 'urgent' | 'empathetic';
  };
  customInstructions?: string;
}

export interface RPResponse {
  subject?: string;
  content: string;
  suggestions?: string[];
  confidence: number;
  generatedAt: string;
}

export interface RPAnalysis {
  sentiment: 'positive' | 'neutral' | 'negative';
  urgency: 'low' | 'medium' | 'high';
  intent: 'question' | 'complaint' | 'purchase' | 'support' | 'feedback' | 'inquiry';
  keyTopics: string[];
  recommendedActions: string[];
}

class RPAgent {
  private genAI: GoogleGenerativeAI | null = null;
  private model: GenerativeModel | null = null;
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.GOOGLE_GEMINI_API_KEY || 'AIzaSyDZXEW_17U_diylG2g0Xc0f8BnKACpqLUo';

    if (this.apiKey) {
      this.genAI = new GoogleGenerativeAI(this.apiKey);
      this.model = this.genAI.getGenerativeModel({
        model: 'gemini-1.5-flash',
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 2000,
          topP: 0.8,
          topK: 40,
        },
      });
      logger.info('RP Agent initialized with Google Gemini', 'rp-agent');
    } else {
      logger.error('No API key found for RP Agent', 'rp-agent');
    }
  }

  private buildCustomerProfile(customer: CustomerContext): string {
    let profile = [
      `Naam: ${customer.name}`,
      `Email: ${customer.email}`,
      customer.company ? `Bedrijf: ${customer.company}` : '',
      customer.industry ? `Industrie: ${customer.industry}` : '',
      customer.preferences?.communicationStyle ?
        `Communicatiestijl: ${customer.preferences.communicationStyle}` : '',
      customer.preferences?.preferredLanguage ?
        `Voorkeurstaal: ${customer.preferences.preferredLanguage}` : '',
    ].filter(Boolean).join('\n');

    if (customer.previousInteractions?.length) {
      profile += '\n\nVorige interacties:';
      customer.previousInteractions.slice(-5).forEach(interaction => {
        profile += `\n- ${interaction.date}: ${interaction.type} - ${interaction.summary}`;
        if (interaction.sentiment) {
          profile += ` (Sentiment: ${interaction.sentiment})`;
        }
      });
    }

    return profile;
  }

  private getPromptForType(type: RPRequest['type']): string {
    const prompts = {
      email_reply: `Je bent een professionele CRM assistent die helpt met het beantwoorden van klantemails.
      Genereer een gepersonaliseerde, professionele reactie gebaseerd op de klantcontext.
      Houd rekening met de vorige interacties en de communicatiestijl van de klant.
      De reactie moet behulpzaam, vriendelijk en oplossingsgericht zijn.`,

      follow_up: `Je bent een CRM verkoper die follow-up berichten stuurt.
      Creëer een natuurlijke follow-up gebaseerd op de laatste interactie.
      Focus op het voortzetten van de relatie en het identificeren van nieuwe kansen.
      Wees niet te pushy, maar wel proactief.`,

      sales_pitch: `Je bent een professionele verkoper die een verkoop pitch maakt.
      Creëer een overtuigende maar niet agressieve verkoopboodschap.
      Focus op de voordelen voor de klant en hoe het product/dienst hun problemen oplost.
      Gebruik sociale proof en concrete resultaten waar mogelijk.`,

      complaint_response: `Je bent een customer service professional die klachten afhandelt.
      Toon empathie en begrip voor het probleem van de klant.
      Neem verantwoordelijkheid waar nodig en bied concrete oplossingen aan.
      Focus op het herstellen van het vertrouwen en het verbeteren van de relatie.`,

      thank_you: `Je bent een professionele relatiebeheerder die bedank berichten stuurt.
      Maak een oprechte, gepersonaliseerde bedankboodschap.
      Benadruk successen en kijk vooruit naar toekomstige samenwerking.
      Houd het positief en bouw verder aan de relatie.`,

      reminder: `Je bent een professionele account manager die reminders stuurt.
      Creëer een vriendelijke maar duidelijke herinnering.
      Wees respectvol voor de tijd van de klant en bied flexibiliteit aan.
      Focus op wederzijdse waarde en relatie onderhoud.`
    };

    return prompts[type] || prompts.email_reply;
  }

  async generateResponse(request: RPRequest): Promise<RPResponse> {
    if (!this.model) {
      logger.error('RP Agent model not initialized', 'rp-agent');
      throw new Error('RP Agent not initialized. Please check your API key.');
    }

    const { type, customer, context, customInstructions } = request;

    const systemPrompt = this.getPromptForType(type);
    const customerProfile = this.buildCustomerProfile(customer);

    let userPrompt = `${systemPrompt}

KLANT PROFIEL:
${customerProfile}

`;

    if (context?.originalMessage) {
      userPrompt += `ORIGINELE BERICHT:
"${context.originalMessage}"

`;
    }

    if (context?.productService) {
      userPrompt += `PRODUCT/DIENST: ${context.productService}

`;
    }

    if (context?.urgency) {
      userPrompt += `URGENTIE: ${context.urgency}

`;
    }

    if (context?.tone) {
      userPrompt += `GEWENSTE TOON: ${context.tone}

`;
    }

    if (customInstructions) {
      userPrompt += `EXTRA INSTRUCTIES: ${customInstructions}

`;
    }

    userPrompt += `
Genereer een ${type === 'email_reply' ? 'email reactie' : type.replace('_', ' ')} in het Nederlands.
${type === 'email_reply' ? 'Include een geschikt onderwerp als dat relevant is.' : ''}
Maak het persoonlijk, professioneel en effectief.
Houd rekening met de Nederlandse bedrijfscultuur en communicatie norms.`;

    try {
      logger.info('Generating response with Gemini', 'rp-agent', { type, customerId: customer.id });
      const result = await this.model.generateContent(userPrompt);
      const response = result.response;
      const content = response.text();
      
      if (!content) {
        throw new Error('Empty response from Gemini model');
      }

      // Parse response voor subject en content als het een email is
      let subject: string | undefined;
      let responseContent = content;

      if (type === 'email_reply' && content.includes('\n\n')) {
        const lines = content.split('\n');
        if (lines[0].toLowerCase().includes('onderwerp') || lines[0].startsWith('Subject:')) {
          subject = lines[0].replace(/^(onderwerp|subject):\s*/i, '').trim();
          responseContent = lines.slice(1).join('\n').trim();
        }
      }

      const rpResponse: RPResponse = {
        subject,
        content: responseContent,
        confidence: 0.85, // Placeholder - could be improved with actual confidence scoring
        generatedAt: new Date().toISOString(),
        suggestions: [
          'Controleer de personalisatie',
          'Verificeer de contactgegevens',
          'Test de toon voor de juiste balans'
        ]
      };

      logger.info('RP Agent response generated', 'rp-agent', {
        type,
        customerId: customer.id,
        hasSubject: !!subject
      });

      return rpResponse;

    } catch (error) {
      logger.error('RP Agent response generation failed', 'rp-agent', error);
      
      // Return a fallback response instead of throwing
      const fallbackResponse: RPResponse = {
        content: `Beste ${customer.name},\n\nDank je voor je bericht. We nemen zo snel mogelijk contact met je op.\n\nMet vriendelijke groet,\nHet Skiper team`,
        confidence: 0.1,
        generatedAt: new Date().toISOString(),
        suggestions: ['Controleer de API configuratie', 'Verificeer de API key']
      };
      
      if (type === 'email_reply') {
        fallbackResponse.subject = 'Re: Jouw bericht';
      }
      
      return fallbackResponse;
    }
  }

  async analyzeMessage(message: string, customer?: CustomerContext): Promise<RPAnalysis> {
    if (!this.model) {
      throw new Error('RP Agent not initialized. Please check your API key.');
    }

    const systemPrompt = `Je bent een expert in het analyseren van klantberichten voor CRM doeleinden.
    Analyseer het sentiment, urgentie, intentie en belangrijkste onderwerpen van het bericht.
    Geef ook aanbevolen acties voor follow-up.`;

    let userPrompt = `${systemPrompt}

BERICHT TE ANALYSEREN:
"${message}"

`;

    if (customer) {
      userPrompt += `KLANT CONTEXT:
${this.buildCustomerProfile(customer)}

`;
    }

    userPrompt += `
Geef je analyse in het volgende JSON format:
{
  "sentiment": "positive|neutral|negative",
  "urgency": "low|medium|high",
  "intent": "question|complaint|purchase|support|feedback|inquiry",
  "keyTopics": ["array", "of", "key", "topics"],
  "recommendedActions": ["array", "of", "recommended", "actions"]
}`;

    try {
      logger.info('Analyzing message with Gemini', 'rp-agent', { messageLength: message.length });
      const result = await this.model.generateContent(userPrompt);
      const response = result.response;
      const text = response.text();

      if (!text) {
        throw new Error('Empty response from Gemini model');
      }

      // Parse JSON response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('Invalid response format');
      }

      const analysis: RPAnalysis = JSON.parse(jsonMatch[0]);

      logger.info('Message analysis completed', 'rp-agent', {
        sentiment: analysis.sentiment,
        intent: analysis.intent,
        topicsCount: analysis.keyTopics.length
      });

      return analysis;

    } catch (error) {
      logger.error('Message analysis failed', 'rp-agent', error);
      
      // Return fallback analysis
      return {
        sentiment: 'neutral',
        urgency: 'medium',
        intent: 'inquiry',
        keyTopics: ['algemeen'],
        recommendedActions: ['Neem contact op met de klant', 'Verzamel meer informatie']
      };
    }
  }

  async generateBulkResponses(requests: RPRequest[]): Promise<RPResponse[]> {
    const responses: RPResponse[] = [];

    for (const request of requests) {
      try {
        const response = await this.generateResponse(request);
        responses.push(response);

        // Small delay om rate limiting te voorkomen
        await new Promise(resolve => setTimeout(resolve, 100));
      } catch (error) {
        logger.error('Bulk response generation failed for request', 'rp-agent', {
          type: request.type,
          customerId: request.customer.id,
          error: error instanceof Error ? error.message : String(error)
        });
        // Continue met volgende request
      }
    }

    return responses;
  }

  isConfigured(): boolean {
    return !!this.apiKey && !!this.genAI;
  }

  getCapabilities(): string[] {
    return [
      'email_reply',
      'follow_up',
      'sales_pitch',
      'complaint_response',
      'thank_you',
      'reminder',
      'message_analysis'
    ];
  }
}

// Export singleton instance
export const rpAgent = new RPAgent();

// Export class for testing
export { RPAgent };
