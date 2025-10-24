// lib/email/quote-email-service.ts

import { GeneratedQuote } from '@/lib/ai/quote-generator';
import { logger } from '../../utils/helpers/logger';

export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  html: string;
  text: string;
}

export class QuoteEmailService {
  private templates: EmailTemplate[] = [
    {
      id: 'quote-sent',
      name: 'Offerte Verzonden',
      subject: 'Offerte {quoteId} - {projectTitle}',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .header { background: #e78a53; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; }
            .quote-details { background: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0; }
            .cta-button { background: #e78a53; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0; }
            .footer { background: #f8f9fa; padding: 15px; text-align: center; font-size: 12px; color: #666; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Offerte {quoteId}</h1>
            <p>Beste {customerName},</p>
          </div>
          <div class="content">
            <p>Bedankt voor je interesse in onze diensten! Hierbij ontvang je de offerte voor <strong>{projectTitle}</strong>.</p>
            
            <div class="quote-details">
              <h3>Offerte Details:</h3>
              <p><strong>Project:</strong> {projectTitle}</p>
              <p><strong>Beschrijving:</strong> {projectDescription}</p>
              <p><strong>Totaal bedrag:</strong> {totalAmount}</p>
              <p><strong>Geldig tot:</strong> {validUntil}</p>
            </div>
            
            <p>De offerte is als PDF bijgevoegd. Je kunt deze downloaden en bekijken.</p>
            
            <a href="{pdfUrl}" class="cta-button">Bekijk Offerte PDF</a>
            
            <p>Heb je vragen over deze offerte? Neem gerust contact met ons op!</p>
            
            <p>Met vriendelijke groet,<br>
            Het Skiper Team</p>
          </div>
          <div class="footer">
            <p>Skiper - AI-Powered Business Solutions<br>
            info@skiper.nl | +31 6 12345678</p>
          </div>
        </body>
        </html>
      `,
      text: `
        Offerte {quoteId} - {projectTitle}
        
        Beste {customerName},
        
        Bedankt voor je interesse in onze diensten! Hierbij ontvang je de offerte voor {projectTitle}.
        
        Offerte Details:
        - Project: {projectTitle}
        - Beschrijving: {projectDescription}
        - Totaal bedrag: {totalAmount}
        - Geldig tot: {validUntil}
        
        De offerte is als PDF bijgevoegd.
        
        Heb je vragen over deze offerte? Neem gerust contact met ons op!
        
        Met vriendelijke groet,
        Het Skiper Team
        
        ---
        Skiper - AI-Powered Business Solutions
        info@skiper.nl | +31 6 12345678
      `
    },
    {
      id: 'quote-reminder',
      name: 'Offerte Herinnering',
      subject: 'Herinnering: Offerte {quoteId} verloopt binnenkort',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .header { background: #ff6b6b; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; }
            .warning { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0; }
            .cta-button { background: #e78a53; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Offerte Herinnering</h1>
            <p>Beste {customerName},</p>
          </div>
          <div class="content">
            <div class="warning">
              <h3>⚠️ Uw offerte verloopt binnenkort!</h3>
              <p>Offerte {quoteId} voor <strong>{projectTitle}</strong> verloopt op {validUntil}.</p>
            </div>
            
            <p>We willen je graag herinneren aan deze offerte. Als je nog interesse hebt, neem dan zo snel mogelijk contact met ons op.</p>
            
            <a href="{pdfUrl}" class="cta-button">Bekijk Offerte Opnieuw</a>
            
            <p>Heb je vragen of wil je de offerte aanpassen? We helpen je graag verder!</p>
            
            <p>Met vriendelijke groet,<br>
            Het Skiper Team</p>
          </div>
        </body>
        </html>
      `,
      text: `
        Herinnering: Offerte {quoteId} verloopt binnenkort
        
        Beste {customerName},
        
        ⚠️ Uw offerte verloopt binnenkort!
        Offerte {quoteId} voor {projectTitle} verloopt op {validUntil}.
        
        We willen je graag herinneren aan deze offerte. Als je nog interesse hebt, neem dan zo snel mogelijk contact met ons op.
        
        Heb je vragen of wil je de offerte aanpassen? We helpen je graag verder!
        
        Met vriendelijke groet,
        Het Skiper Team
      `
    }
  ];

  async sendQuoteEmail(quote: GeneratedQuote, templateId: string = 'quote-sent', pdfBlob?: Blob): Promise<boolean> {
    try {
      const template = this.templates.find(t => t.id === templateId);
      if (!template) {
        throw new Error(`Email template ${templateId} not found`);
      }

      const emailData = this.prepareEmailData(quote, template);
      
      logger.info('Sending quote email', 'quote-email-service', {
        quoteId: quote.id,
        customerEmail: quote.customer.email,
        templateId
      });

      // In a real implementation, you would call your email service API here
      // For now, we'll simulate the email sending
      await this.simulateEmailSending(emailData, pdfBlob);

      return true;
    } catch (error) {
      logger.error('Failed to send quote email', 'quote-email-service', error);
      return false;
    }
  }

  private prepareEmailData(quote: GeneratedQuote, template: EmailTemplate) {
    const formatPrice = (price: number) => {
      return new Intl.NumberFormat('nl-NL', {
        style: 'currency',
        currency: 'EUR'
      }).format(price);
    };

    const formatDate = (dateString: string) => {
      return new Date(dateString).toLocaleDateString('nl-NL');
    };

    const replacements = {
      '{quoteId}': quote.id,
      '{projectTitle}': quote.title,
      '{projectDescription}': quote.description,
      '{customerName}': quote.customer.name,
      '{customerEmail}': quote.customer.email || '',
      '{totalAmount}': formatPrice(quote.total),
      '{validUntil}': formatDate(quote.validUntil),
      '{pdfUrl}': `#` // In real implementation, this would be the actual PDF URL
    };

    let subject = template.subject;
    let html = template.html;
    let text = template.text;

    // Replace placeholders
    Object.entries(replacements).forEach(([placeholder, value]) => {
      subject = subject.replace(new RegExp(placeholder, 'g'), value);
      html = html.replace(new RegExp(placeholder, 'g'), value);
      text = text.replace(new RegExp(placeholder, 'g'), value);
    });

    return {
      to: quote.customer.email || '',
      subject,
      html,
      text,
      attachments: pdfBlob ? [{
        filename: `offerte-${quote.id}.pdf`,
        content: pdfBlob,
        contentType: 'application/pdf'
      }] : []
    };
  }

  private async simulateEmailSending(emailData: any, pdfBlob?: Blob): Promise<void> {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    logger.info('Email sent successfully', 'quote-email-service', {
      to: emailData.to,
      subject: emailData.subject,
      hasAttachment: !!pdfBlob
    });
  }

  async sendQuoteReminder(quote: GeneratedQuote): Promise<boolean> {
    return this.sendQuoteEmail(quote, 'quote-reminder');
  }

  getAvailableTemplates(): EmailTemplate[] {
    return this.templates;
  }

  async createCustomTemplate(template: Omit<EmailTemplate, 'id'>): Promise<EmailTemplate> {
    const newTemplate: EmailTemplate = {
      ...template,
      id: `custom-${Date.now()}`
    };
    
    this.templates.push(newTemplate);
    
    logger.info('Custom email template created', 'quote-email-service', {
      templateId: newTemplate.id,
      templateName: newTemplate.name
    });
    
    return newTemplate;
  }
}

export const quoteEmailService = new QuoteEmailService();
