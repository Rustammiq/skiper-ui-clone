// lib/whatsapp/whatsapp-service.ts

import { GeneratedQuote } from '@/lib/ai/quote-generator';
import { logger } from '../../utils/helpers/logger';

export interface WhatsAppMessage {
  to: string;
  message: string;
  type: 'text' | 'template' | 'media';
  mediaUrl?: string;
  templateName?: string;
  templateParams?: string[];
}

export class WhatsAppService {
  private apiUrl = process.env.WHATSAPP_API_URL || 'https://graph.facebook.com/v18.0';
  private accessToken = process.env.WHATSAPP_ACCESS_TOKEN || '';
  private phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID || '';

  async sendQuoteMessage(quote: GeneratedQuote, pdfUrl?: string): Promise<boolean> {
    try {
      if (!quote.customer.phone) {
        throw new Error('Customer phone number is required for WhatsApp');
      }

      const message = this.generateQuoteMessage(quote, pdfUrl);
      
      logger.info('Sending WhatsApp quote message', 'whatsapp-service', {
        quoteId: quote.id,
        customerPhone: quote.customer.phone,
        messageLength: message.length
      });

      // In a real implementation, you would call the WhatsApp Business API here
      await this.simulateWhatsAppSending({
        to: quote.customer.phone,
        message,
        type: 'text'
      });

      return true;
    } catch (error) {
      logger.error('Failed to send WhatsApp message', 'whatsapp-service', error);
      return false;
    }
  }

  private generateQuoteMessage(quote: GeneratedQuote, pdfUrl?: string): string {
    const formatPrice = (price: number) => {
      return new Intl.NumberFormat('nl-NL', {
        style: 'currency',
        currency: 'EUR'
      }).format(price);
    };

    const formatDate = (dateString: string) => {
      return new Date(dateString).toLocaleDateString('nl-NL');
    };

    let message = `🎉 *Offerte ${quote.id} is klaar!*\n\n`;
    message += `Beste ${quote.customer.name},\n\n`;
    message += `Bedankt voor je interesse! Hier is je offerte voor *${quote.title}*:\n\n`;
    message += `📋 *Project Details:*\n`;
    message += `• ${quote.description}\n\n`;
    message += `💰 *Totaal bedrag:* ${formatPrice(quote.total)}\n`;
    message += `📅 *Geldig tot:* ${formatDate(quote.validUntil)}\n\n`;
    
    if (quote.notes) {
      message += `🤖 *AI Notities:* ${quote.notes}\n\n`;
    }

    message += `📄 *Offerte Items:*\n`;
    quote.items.forEach((item, index) => {
      message += `${index + 1}. ${item.description}\n`;
      message += `   ${item.quantity} × ${formatPrice(item.unitPrice)} = ${formatPrice(item.totalPrice)}\n`;
    });

    message += `\n✅ *Volgende stappen:*\n`;
    message += `• Bekijk de offerte PDF\n`;
    message += `• Stel vragen indien nodig\n`;
    message += `• Laat weten of je akkoord gaat\n\n`;

    if (pdfUrl) {
      message += `📎 *PDF bijlage:* ${pdfUrl}\n\n`;
    }

    message += `Heb je vragen? Stuur gerust een bericht terug!\n\n`;
    message += `Met vriendelijke groet,\n`;
    message += `Het Skiper Team 🤖\n\n`;
    message += `---\n`;
    message += `Skiper - AI-Powered Business Solutions\n`;
    message += `📧 info@skiper.nl | 📞 +31 6 12345678`;

    return message;
  }

  async sendQuoteReminder(quote: GeneratedQuote): Promise<boolean> {
    try {
      if (!quote.customer.phone) {
        throw new Error('Customer phone number is required for WhatsApp');
      }

      const message = this.generateReminderMessage(quote);
      
      logger.info('Sending WhatsApp reminder', 'whatsapp-service', {
        quoteId: quote.id,
        customerPhone: quote.customer.phone
      });

      await this.simulateWhatsAppSending({
        to: quote.customer.phone,
        message,
        type: 'text'
      });

      return true;
    } catch (error) {
      logger.error('Failed to send WhatsApp reminder', 'whatsapp-service', error);
      return false;
    }
  }

  private generateReminderMessage(quote: GeneratedQuote): string {
    const formatDate = (dateString: string) => {
      return new Date(dateString).toLocaleDateString('nl-NL');
    };

    let message = `⏰ *Offerte Herinnering*\n\n`;
    message += `Beste ${quote.customer.name},\n\n`;
    message += `We willen je graag herinneren aan offerte *${quote.id}* voor *${quote.title}*.\n\n`;
    message += `⚠️ *Deze offerte verloopt op ${formatDate(quote.validUntil)}*\n\n`;
    message += `Heb je nog interesse? Laat het ons weten!\n\n`;
    message += `Met vriendelijke groet,\n`;
    message += `Het Skiper Team 🤖`;

    return message;
  }

  async sendQuickMessage(phoneNumber: string, message: string): Promise<boolean> {
    try {
      logger.info('Sending quick WhatsApp message', 'whatsapp-service', {
        phoneNumber,
        messageLength: message.length
      });

      await this.simulateWhatsAppSending({
        to: phoneNumber,
        message,
        type: 'text'
      });

      return true;
    } catch (error) {
      logger.error('Failed to send quick WhatsApp message', 'whatsapp-service', error);
      return false;
    }
  }

  private async simulateWhatsAppSending(messageData: WhatsAppMessage): Promise<void> {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    logger.info('WhatsApp message sent successfully', 'whatsapp-service', {
      to: messageData.to,
      type: messageData.type,
      messageLength: messageData.message.length
    });
  }

  generateWhatsAppUrl(phoneNumber: string, message?: string): string {
    const cleanNumber = phoneNumber.replace(/\D/g, '');
    const encodedMessage = message ? encodeURIComponent(message) : '';
    
    return `https://wa.me/${cleanNumber}${encodedMessage ? `?text=${encodedMessage}` : ''}`;
  }

  async sendTemplateMessage(templateName: string, phoneNumber: string, params: string[]): Promise<boolean> {
    try {
      logger.info('Sending WhatsApp template message', 'whatsapp-service', {
        templateName,
        phoneNumber,
        params
      });

      await this.simulateWhatsAppSending({
        to: phoneNumber,
        message: `Template: ${templateName}`,
        type: 'template',
        templateName,
        templateParams: params
      });

      return true;
    } catch (error) {
      logger.error('Failed to send WhatsApp template message', 'whatsapp-service', error);
      return false;
    }
  }

  getAvailableTemplates(): string[] {
    return [
      'quote_sent',
      'quote_reminder',
      'quote_accepted',
      'quote_rejected',
      'payment_reminder',
      'project_update'
    ];
  }
}

export const whatsappService = new WhatsAppService();
