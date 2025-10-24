// lib/templates/quote-templates.ts

import { GeneratedQuote } from '@/lib/ai/quote-generator';

export interface QuoteTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  baseItems: Array<{
    description: string;
    category: string;
    unitPrice: number;
    quantity: number;
    notes?: string;
  }>;
  terms: string[];
  styling: {
    primaryColor: string;
    secondaryColor: string;
    logoUrl?: string;
    fontFamily: string;
  };
  isDefault: boolean;
  createdAt: string;
}

export class QuoteTemplateService {
  private templates: QuoteTemplate[] = [
    {
      id: 'web-development',
      name: 'Website Ontwikkeling',
      description: 'Standaard template voor website projecten',
      category: 'web-development',
      baseItems: [
        {
          description: 'Website ontwikkeling',
          category: 'development',
          unitPrice: 85,
          quantity: 8,
          notes: 'Inclusief responsive design',
        },
        {
          description: 'Content Management Systeem',
          category: 'development',
          unitPrice: 75,
          quantity: 4,
          notes: 'WordPress of custom CMS',
        },
        {
          description: 'SEO optimalisatie',
          category: 'marketing',
          unitPrice: 150,
          quantity: 1,
          notes: 'Basis SEO setup',
        },
        {
          description: 'Hosting setup (12 maanden)',
          category: 'hosting',
          unitPrice: 25,
          quantity: 12,
          notes: 'Inclusief SSL certificaat',
        },
      ],
      terms: [
        'Offerte is 30 dagen geldig',
        'Betaling binnen 14 dagen na factuur',
        'Wijzigingen worden apart gefactureerd',
        'Intellectueel eigendom blijft bij opdrachtgever na betaling',
        'Hosting wordt jaarlijks verlengd tenzij opgezegd',
        'Algemene voorwaarden van toepassing',
      ],
      styling: {
        primaryColor: '#e78a53',
        secondaryColor: '#f8f9fa',
        fontFamily: 'Arial, sans-serif',
      },
      isDefault: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'mobile-app',
      name: 'Mobile App Ontwikkeling',
      description: 'Template voor mobile app projecten',
      category: 'mobile-development',
      baseItems: [
        {
          description: 'Mobile app ontwikkeling',
          category: 'development',
          unitPrice: 120,
          quantity: 20,
          notes: 'React Native of Flutter',
        },
        {
          description: 'Backend API ontwikkeling',
          category: 'development',
          unitPrice: 100,
          quantity: 12,
          notes: 'RESTful API met database',
        },
        {
          description: 'App Store publicatie',
          category: 'deployment',
          unitPrice: 200,
          quantity: 1,
          notes: 'iOS en Android stores',
        },
        {
          description: 'Push notificaties',
          category: 'features',
          unitPrice: 150,
          quantity: 1,
          notes: 'Firebase integratie',
        },
      ],
      terms: [
        'Offerte is 30 dagen geldig',
        'Betaling in 3 termijnen: 40% start, 40% bij oplevering, 20% na goedkeuring',
        'App Store fees zijn niet inbegrepen',
        'Onderhoud en updates worden apart gefactureerd',
        'Intellectueel eigendom blijft bij opdrachtgever na betaling',
        'Algemene voorwaarden van toepassing',
      ],
      styling: {
        primaryColor: '#007AFF',
        secondaryColor: '#f0f8ff',
        fontFamily: 'Arial, sans-serif',
      },
      isDefault: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'e-commerce',
      name: 'E-commerce Website',
      description: 'Template voor online shops en e-commerce',
      category: 'e-commerce',
      baseItems: [
        {
          description: 'E-commerce website ontwikkeling',
          category: 'development',
          unitPrice: 95,
          quantity: 15,
          notes: 'WooCommerce of Shopify',
        },
        {
          description: 'Betaling integratie',
          category: 'integration',
          unitPrice: 200,
          quantity: 1,
          notes: 'Mollie, Stripe of iDEAL',
        },
        {
          description: 'Product catalogus setup',
          category: 'content',
          unitPrice: 50,
          quantity: 1,
          notes: 'Tot 100 producten',
        },
        {
          description: 'SEO optimalisatie',
          category: 'marketing',
          unitPrice: 200,
          quantity: 1,
          notes: 'E-commerce SEO',
        },
        {
          description: 'SSL certificaat',
          category: 'security',
          unitPrice: 50,
          quantity: 1,
          notes: '1 jaar geldig',
        },
      ],
      terms: [
        'Offerte is 30 dagen geldig',
        'Betaling binnen 14 dagen na factuur',
        'Transactiekosten zijn niet inbegrepen',
        'Wijzigingen worden apart gefactureerd',
        'Intellectueel eigendom blijft bij opdrachtgever na betaling',
        'Algemene voorwaarden van toepassing',
      ],
      styling: {
        primaryColor: '#28a745',
        secondaryColor: '#f8fff8',
        fontFamily: 'Arial, sans-serif',
      },
      isDefault: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'consulting',
      name: 'Consulting & Advies',
      description: 'Template voor consulting en advies projecten',
      category: 'consulting',
      baseItems: [
        {
          description: 'Strategisch advies',
          category: 'consulting',
          unitPrice: 150,
          quantity: 8,
          notes: 'Inclusief rapportage',
        },
        {
          description: 'Marktonderzoek',
          category: 'research',
          unitPrice: 100,
          quantity: 4,
          notes: 'Competitor analyse',
        },
        {
          description: 'Implementatie begeleiding',
          category: 'consulting',
          unitPrice: 120,
          quantity: 6,
          notes: 'Project management',
        },
      ],
      terms: [
        'Offerte is 30 dagen geldig',
        'Betaling binnen 14 dagen na factuur',
        'Reiskosten worden apart gefactureerd',
        'Wijzigingen worden apart gefactureerd',
        'Intellectueel eigendom blijft bij opdrachtgever na betaling',
        'Algemene voorwaarden van toepassing',
      ],
      styling: {
        primaryColor: '#6f42c1',
        secondaryColor: '#f8f5ff',
        fontFamily: 'Arial, sans-serif',
      },
      isDefault: true,
      createdAt: new Date().toISOString(),
    },
  ];

  getTemplates(): QuoteTemplate[] {
    return [...this.templates];
  }

  getTemplateById(id: string): QuoteTemplate | undefined {
    return this.templates.find(template => template.id === id);
  }

  getTemplatesByCategory(category: string): QuoteTemplate[] {
    return this.templates.filter(template => template.category === category);
  }

  createTemplate(template: Omit<QuoteTemplate, 'id' | 'createdAt'>): QuoteTemplate {
    const newTemplate: QuoteTemplate = {
      ...template,
      id: `custom-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };

    this.templates.push(newTemplate);
    return newTemplate;
  }

  updateTemplate(id: string, updates: Partial<QuoteTemplate>): boolean {
    const index = this.templates.findIndex(template => template.id === id);
    if (index === -1) {return false;}

    this.templates[index] = { ...this.templates[index], ...updates };
    return true;
  }

  deleteTemplate(id: string): boolean {
    const initialLength = this.templates.length;
    this.templates = this.templates.filter(template => template.id !== id);
    return this.templates.length < initialLength;
  }

  applyTemplateToQuote(quote: GeneratedQuote, templateId: string): GeneratedQuote {
    const template = this.getTemplateById(templateId);
    if (!template) {return quote;}

    // Apply template items
    const templateItems = template.baseItems.map(item => ({
      id: `template-${item.description.toLowerCase().replace(/\s+/g, '-')}`,
      description: item.description,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      totalPrice: item.quantity * item.unitPrice,
      category: item.category,
      notes: item.notes,
    }));

    // Calculate new totals
    const subtotal = templateItems.reduce((sum, item) => sum + item.totalPrice, 0);
    const vatAmount = subtotal * quote.vatRate;
    const total = subtotal + vatAmount;

    return {
      ...quote,
      items: templateItems,
      subtotal,
      vatAmount,
      total,
      terms: template.terms,
    };
  }

  getAvailableCategories(): string[] {
    const categories = new Set(this.templates.map(template => template.category));
    return Array.from(categories);
  }

  duplicateTemplate(id: string, newName: string): QuoteTemplate | null {
    const originalTemplate = this.getTemplateById(id);
    if (!originalTemplate) {return null;}

    const duplicatedTemplate: QuoteTemplate = {
      ...originalTemplate,
      id: `custom-${Date.now()}`,
      name: newName,
      isDefault: false,
      createdAt: new Date().toISOString(),
    };

    this.templates.push(duplicatedTemplate);
    return duplicatedTemplate;
  }
}

export const quoteTemplateService = new QuoteTemplateService();
