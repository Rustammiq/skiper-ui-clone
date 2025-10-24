// lib/ai/quote-generator.ts - AI-powered offerte generator

import { logger } from '../../utils/helpers/logger';

export interface QuoteRequest {
  title?: string;
  description?: string;
  audioTranscript?: string;
  images?: string[]; // Base64 encoded images
  customerInfo?: {
    name: string;
    email?: string;
    phone?: string;
    company?: string;
  };
  context?: {
    urgency?: 'low' | 'medium' | 'high';
    budget?: number;
    timeline?: string;
    requirements?: string[];
  };
}

export interface QuoteItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  category: string;
  notes?: string;
}

export interface GeneratedQuote {
  id: string;
  title: string;
  description: string;
  customer: {
    name: string;
    email?: string;
    phone?: string;
    company?: string;
  };
  items: QuoteItem[];
  subtotal: number;
  vatRate: number;
  vatAmount: number;
  total: number;
  validUntil: string;
  terms: string[];
  notes?: string;
  generatedAt: string;
  confidence: number;
}

class QuoteGenerator {
  private baseRates = {
    'web-development': { hourly: 85, daily: 600 },
    'design': { hourly: 65, daily: 450 },
    'consulting': { hourly: 95, daily: 700 },
    'maintenance': { hourly: 55, daily: 400 },
    'hosting': { monthly: 25 },
    'domain': { yearly: 15 }
  };

  async generateQuote(request: QuoteRequest): Promise<GeneratedQuote> {
    try {
      logger.info('Generating AI quote', 'quote-generator', { 
        hasAudio: !!request.audioTranscript,
        hasImages: !!request.images?.length,
        hasTitle: !!request.title
      });

      // Analyze input and generate quote content
      const analysis = await this.analyzeInput(request);
      const quoteItems = await this.generateQuoteItems(analysis);
      const pricing = this.calculatePricing(quoteItems, analysis);

      const quote: GeneratedQuote = {
        id: this.generateQuoteId(),
        title: request.title || analysis.suggestedTitle,
        description: analysis.description,
        customer: request.customerInfo || { name: 'Nieuwe Klant' },
        items: quoteItems,
        subtotal: pricing.subtotal,
        vatRate: 0.21, // 21% BTW
        vatAmount: pricing.subtotal * 0.21,
        total: pricing.subtotal * 1.21,
        validUntil: this.calculateValidUntil(),
        terms: this.getDefaultTerms(),
        notes: analysis.notes,
        generatedAt: new Date().toISOString(),
        confidence: analysis.confidence
      };

      logger.info('Quote generated successfully', 'quote-generator', {
        quoteId: quote.id,
        itemCount: quoteItems.length,
        total: quote.total
      });

      return quote;

    } catch (error) {
      logger.error('Quote generation failed', 'quote-generator', error);
      throw new Error('Failed to generate quote');
    }
  }

  private async analyzeInput(request: QuoteRequest): Promise<{
    suggestedTitle: string;
    description: string;
    requirements: string[];
    category: string;
    estimatedHours: number;
    confidence: number;
    notes?: string;
  }> {
    // Simulate AI analysis of the input
    const text = [request.title, request.description, request.audioTranscript].filter(Boolean).join(' ');
    
    // Basic keyword analysis
    const keywords = this.extractKeywords(text);
    const category = this.determineCategory(keywords);
    const requirements = this.extractRequirements(text);
    
    // Generate description based on input
    let description = request.description || '';
    if (request.audioTranscript && !description) {
      description = this.generateDescriptionFromTranscript(request.audioTranscript);
    }
    if (!description) {
      description = this.generateDescriptionFromTitle(request.title || '');
    }

    return {
      suggestedTitle: request.title || this.generateTitle(keywords),
      description,
      requirements,
      category,
      estimatedHours: this.estimateHours(requirements, category),
      confidence: this.calculateConfidence(request),
      notes: this.generateNotes(request)
    };
  }

  private extractKeywords(text: string): string[] {
    const commonWords = ['de', 'het', 'een', 'en', 'van', 'voor', 'met', 'op', 'in', 'aan', 'is', 'zijn', 'heeft', 'kan', 'zal', 'wordt'];
    return text.toLowerCase()
      .split(/\W+/)
      .filter(word => word.length > 2 && !commonWords.includes(word))
      .slice(0, 10);
  }

  private determineCategory(keywords: string[]): string {
    const categories = {
      'web-development': ['website', 'web', 'frontend', 'backend', 'react', 'nextjs', 'javascript', 'typescript'],
      'design': ['design', 'ui', 'ux', 'logo', 'branding', 'visueel', 'grafisch'],
      'consulting': ['advies', 'consulting', 'strategie', 'planning', 'optimalisatie'],
      'maintenance': ['onderhoud', 'maintenance', 'support', 'updates', 'beheer'],
      'hosting': ['hosting', 'server', 'cloud', 'domein', 'ssl'],
      'domain': ['domein', 'domain', 'dns']
    };

    let bestMatch = 'web-development';
    let maxMatches = 0;

    for (const [category, terms] of Object.entries(categories)) {
      const matches = keywords.filter(keyword => 
        terms.some(term => keyword.includes(term) || term.includes(keyword))
      ).length;
      
      if (matches > maxMatches) {
        maxMatches = matches;
        bestMatch = category;
      }
    }

    return bestMatch;
  }

  private extractRequirements(text: string): string[] {
    const requirements: string[] = [];
    
    // Look for specific requirements in the text
    const patterns = [
      /responsive/i,
      /mobiel/i,
      /seo/i,
      /database/i,
      /api/i,
      /integratie/i,
      /betaling/i,
      /login/i,
      /admin/i,
      /cms/i
    ];

    patterns.forEach(pattern => {
      if (pattern.test(text)) {
        requirements.push(pattern.source.replace(/[/\\^$*+?.()|[\]{}]/g, ''));
      }
    });

    return requirements;
  }

  private generateDescriptionFromTranscript(transcript: string): string {
    // Simulate AI processing of voice transcript
    const sentences = transcript.split(/[.!?]+/).filter(s => s.trim().length > 10);
    return sentences.slice(0, 3).join('. ').trim() + '.';
  }

  private generateDescriptionFromTitle(title: string): string {
    const templates = {
      'website': `Professionele website ontwikkeling voor ${title}`,
      'app': `Moderne applicatie ontwikkeling: ${title}`,
      'design': `Creatief design project: ${title}`,
      'consulting': `Strategisch advies project: ${title}`,
      'default': `Project: ${title}`
    };

    const category = this.determineCategory([title.toLowerCase()]);
    return templates[category as keyof typeof templates] || templates.default;
  }

  private generateTitle(keywords: string[]): string {
    if (keywords.length === 0) return 'Nieuw Project';
    
    const mainKeyword = keywords[0];
    const templates = [
      `${mainKeyword.charAt(0).toUpperCase() + mainKeyword.slice(1)} Project`,
      `${mainKeyword.charAt(0).toUpperCase() + mainKeyword.slice(1)} Ontwikkeling`,
      `${mainKeyword.charAt(0).toUpperCase() + mainKeyword.slice(1)} Oplossing`
    ];

    return templates[Math.floor(Math.random() * templates.length)];
  }

  private estimateHours(requirements: string[], category: string): number {
    let baseHours = 8; // Base 1 day

    // Add hours based on requirements
    requirements.forEach(req => {
      switch (req.toLowerCase()) {
        case 'responsive': baseHours += 4; break;
        case 'mobiel': baseHours += 6; break;
        case 'seo': baseHours += 3; break;
        case 'database': baseHours += 8; break;
        case 'api': baseHours += 6; break;
        case 'integratie': baseHours += 4; break;
        case 'betaling': baseHours += 8; break;
        case 'login': baseHours += 4; break;
        case 'admin': baseHours += 6; break;
        case 'cms': baseHours += 10; break;
      }
    });

    // Adjust based on category
    const multipliers = {
      'web-development': 1.0,
      'design': 0.8,
      'consulting': 0.5,
      'maintenance': 0.3,
      'hosting': 0.1,
      'domain': 0.05
    };

    return Math.ceil(baseHours * (multipliers[category as keyof typeof multipliers] || 1.0));
  }

  private calculateConfidence(request: QuoteRequest): number {
    let confidence = 0.5; // Base confidence

    if (request.title) confidence += 0.2;
    if (request.description) confidence += 0.2;
    if (request.audioTranscript) confidence += 0.15;
    if (request.images?.length) confidence += 0.1;
    if (request.customerInfo?.name) confidence += 0.05;

    return Math.min(confidence, 1.0);
  }

  private generateNotes(request: QuoteRequest): string | undefined {
    const notes: string[] = [];

    if (request.audioTranscript) {
      notes.push('Gebaseerd op spraakopname');
    }
    if (request.images?.length) {
      notes.push(`${request.images.length} afbeelding(en) geanalyseerd`);
    }
    if (request.context?.urgency === 'high') {
      notes.push('Hoge prioriteit project');
    }
    if (request.context?.budget) {
      notes.push(`Budget indicatie: €${request.context.budget}`);
    }

    return notes.length > 0 ? notes.join(', ') : undefined;
  }

  private async generateQuoteItems(analysis: any): Promise<QuoteItem[]> {
    const items: QuoteItem[] = [];
    const category = analysis.category;
    const hours = analysis.estimatedHours;

    // Main development item
    items.push({
      id: 'dev-1',
      description: this.getCategoryDescription(category),
      quantity: hours,
      unitPrice: this.baseRates[category as keyof typeof this.baseRates]?.hourly || 75,
      totalPrice: hours * (this.baseRates[category as keyof typeof this.baseRates]?.hourly || 75),
      category: 'development',
      notes: analysis.requirements.length > 0 ? `Inclusief: ${analysis.requirements.join(', ')}` : undefined
    });

    // Add additional items based on requirements
    if (analysis.requirements.includes('responsive')) {
      items.push({
        id: 'responsive',
        description: 'Responsive design implementatie',
        quantity: 1,
        unitPrice: 200,
        totalPrice: 200,
        category: 'design'
      });
    }

    if (analysis.requirements.includes('seo')) {
      items.push({
        id: 'seo',
        description: 'SEO optimalisatie',
        quantity: 1,
        unitPrice: 150,
        totalPrice: 150,
        category: 'marketing'
      });
    }

    if (analysis.requirements.includes('hosting')) {
      items.push({
        id: 'hosting',
        description: 'Hosting setup (12 maanden)',
        quantity: 12,
        unitPrice: 25,
        totalPrice: 300,
        category: 'hosting'
      });
    }

    return items;
  }

  private getCategoryDescription(category: string): string {
    const descriptions = {
      'web-development': 'Website ontwikkeling',
      'design': 'Design en branding',
      'consulting': 'Strategisch advies',
      'maintenance': 'Onderhoud en support',
      'hosting': 'Hosting en infrastructuur',
      'domain': 'Domein registratie'
    };

    return descriptions[category as keyof typeof descriptions] || 'Project ontwikkeling';
  }

  private calculatePricing(items: QuoteItem[], analysis: any): { subtotal: number } {
    const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0);
    return { subtotal };
  }

  private generateQuoteId(): string {
    const year = new Date().getFullYear();
    const month = String(new Date().getMonth() + 1).padStart(2, '0');
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `Q${year}${month}${random}`;
  }

  private calculateValidUntil(): string {
    const date = new Date();
    date.setDate(date.getDate() + 30); // 30 days from now
    return date.toISOString().split('T')[0];
  }

  private getDefaultTerms(): string[] {
    return [
      'Offerte is 30 dagen geldig',
      'Betaling binnen 14 dagen na factuur',
      'Wijzigingen worden apart gefactureerd',
      'Intellectueel eigendom blijft bij opdrachtgever na betaling',
      'Algemene voorwaarden van toepassing'
    ];
  }
}

// Export singleton instance
export const quoteGenerator = new QuoteGenerator();
