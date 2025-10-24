// lib/pdf/advanced-pdf-generator.ts

import jsPDF from 'jspdf';
import { GeneratedQuote } from '@/lib/ai/quote-generator';

export class AdvancedPDFGenerator {
  private doc: jsPDF;

  constructor() {
    this.doc = new jsPDF();
  }

  async generatePDF(quote: GeneratedQuote): Promise<Blob> {
    this.doc = new jsPDF();
    
    // Set up the document
    this.setupDocument();
    
    // Add header
    this.addHeader(quote);
    
    // Add customer info
    this.addCustomerInfo(quote);
    
    // Add quote details
    this.addQuoteDetails(quote);
    
    // Add items table
    this.addItemsTable(quote);
    
    // Add totals
    this.addTotals(quote);
    
    // Add terms
    this.addTerms(quote);
    
    // Add footer
    this.addFooter(quote);

    return this.doc.output('blob');
  }

  private setupDocument() {
    this.doc.setProperties({
      title: 'Offerte',
      subject: 'AI Generated Quote',
      author: 'Skiper AI',
      creator: 'Skiper Quote Generator'
    });
  }

  private addHeader(quote: GeneratedQuote) {
    // Company logo and info
    this.doc.setFontSize(24);
    this.doc.setTextColor(231, 138, 83); // #e78a53
    this.doc.text('Skiper', 20, 30);
    
    this.doc.setFontSize(10);
    this.doc.setTextColor(100, 100, 100);
    this.doc.text('AI-Powered Business Solutions', 20, 37);
    this.doc.text('info@skiper.nl | +31 6 12345678', 20, 42);

    // Quote info
    this.doc.setFontSize(20);
    this.doc.setTextColor(0, 0, 0);
    this.doc.text(`Offerte ${quote.id}`, 140, 30);
    
    this.doc.setFontSize(10);
    this.doc.setTextColor(100, 100, 100);
    this.doc.text(`Datum: ${this.formatDate(quote.generatedAt)}`, 140, 37);
    this.doc.text(`Geldig tot: ${this.formatDate(quote.validUntil)}`, 140, 42);

    // AI Badge
    this.doc.setFillColor(231, 138, 83);
    this.doc.roundedRect(140, 45, 50, 12, 3, 3, 'F');
    this.doc.setTextColor(255, 255, 255);
    this.doc.setFontSize(8);
    this.doc.text('AI Generated', 145, 53);
    this.doc.text(`${(quote.confidence * 100).toFixed(0)}% confidence`, 145, 58);

    // Line separator
    this.doc.setDrawColor(231, 138, 83);
    this.doc.setLineWidth(2);
    this.doc.line(20, 65, 190, 65);
  }

  private addCustomerInfo(quote: GeneratedQuote) {
    this.doc.setFontSize(14);
    this.doc.setTextColor(0, 0, 0);
    this.doc.text('Klant Informatie', 20, 80);

    this.doc.setFontSize(10);
    this.doc.setTextColor(100, 100, 100);
    this.doc.text(`Naam: ${quote.customer.name}`, 20, 90);
    
    if (quote.customer.email) {
      this.doc.text(`Email: ${quote.customer.email}`, 20, 95);
    }
    if (quote.customer.phone) {
      this.doc.text(`Telefoon: ${quote.customer.phone}`, 20, 100);
    }
    if (quote.customer.company) {
      this.doc.text(`Bedrijf: ${quote.customer.company}`, 20, 105);
    }
  }

  private addQuoteDetails(quote: GeneratedQuote) {
    this.doc.setFontSize(14);
    this.doc.setTextColor(0, 0, 0);
    this.doc.text('Project Details', 20, 120);

    this.doc.setFontSize(12);
    this.doc.text(quote.title, 20, 130);

    this.doc.setFontSize(10);
    this.doc.setTextColor(100, 100, 100);
    const descriptionLines = this.doc.splitTextToSize(quote.description, 150);
    this.doc.text(descriptionLines, 20, 140);

    if (quote.notes) {
      this.doc.setFontSize(9);
      this.doc.setTextColor(231, 138, 83);
      this.doc.text(`AI Notities: ${quote.notes}`, 20, 150);
    }
  }

  private addItemsTable(quote: GeneratedQuote) {
    let yPosition = 170;
    
    // Table header
    this.doc.setFillColor(248, 249, 250);
    this.doc.rect(20, yPosition - 5, 170, 10, 'F');
    
    this.doc.setFontSize(10);
    this.doc.setTextColor(0, 0, 0);
    this.doc.text('Beschrijving', 25, yPosition);
    this.doc.text('Hoeveelheid', 100, yPosition);
    this.doc.text('Prijs per eenheid', 130, yPosition);
    this.doc.text('Totaal', 170, yPosition);
    
    yPosition += 5;

    // Table rows
    quote.items.forEach((item, index) => {
      if (yPosition > 250) {
        this.doc.addPage();
        yPosition = 20;
      }

      this.doc.setFontSize(9);
      this.doc.setTextColor(0, 0, 0);
      
      // Item description
      const descriptionLines = this.doc.splitTextToSize(item.description, 60);
      this.doc.text(descriptionLines, 25, yPosition);
      
      // Category badge
      this.doc.setFontSize(7);
      this.doc.setTextColor(100, 100, 100);
      this.doc.text(item.category, 25, yPosition + 5);
      
      // Quantity
      this.doc.setFontSize(9);
      this.doc.setTextColor(0, 0, 0);
      this.doc.text(item.quantity.toString(), 100, yPosition);
      
      // Unit price
      this.doc.text(this.formatPrice(item.unitPrice), 130, yPosition);
      
      // Total price
      this.doc.setFont('helvetica', 'bold');
      this.doc.text(this.formatPrice(item.totalPrice), 170, yPosition);
      this.doc.setFont('helvetica', 'normal');

      if (item.notes) {
        this.doc.setFontSize(7);
        this.doc.setTextColor(100, 100, 100);
        this.doc.text(item.notes, 25, yPosition + 8);
        yPosition += 15;
      } else {
        yPosition += 10;
      }
    });
  }

  private addTotals(quote: GeneratedQuote) {
    const yPosition = 280;
    
    this.doc.setFontSize(10);
    this.doc.setTextColor(0, 0, 0);
    
    // Subtotal
    this.doc.text('Subtotaal:', 130, yPosition);
    this.doc.text(this.formatPrice(quote.subtotal), 170, yPosition);
    
    // VAT
    this.doc.text(`BTW (${(quote.vatRate * 100).toFixed(0)}%):`, 130, yPosition + 5);
    this.doc.text(this.formatPrice(quote.vatAmount), 170, yPosition + 5);
    
    // Total
    this.doc.setFontSize(12);
    this.doc.setFont('helvetica', 'bold');
    this.doc.text('TOTAAL:', 130, yPosition + 15);
    this.doc.text(this.formatPrice(quote.total), 170, yPosition + 15);
    this.doc.setFont('helvetica', 'normal');
  }

  private addTerms(quote: GeneratedQuote) {
    let yPosition = 310;
    
    this.doc.setFontSize(12);
    this.doc.setTextColor(0, 0, 0);
    this.doc.text('Voorwaarden', 20, yPosition);
    
    yPosition += 10;
    
    this.doc.setFontSize(9);
    this.doc.setTextColor(100, 100, 100);
    
    quote.terms.forEach((term, index) => {
      if (yPosition > 270) {
        this.doc.addPage();
        yPosition = 20;
      }
      
      this.doc.text(`• ${term}`, 25, yPosition);
      yPosition += 5;
    });
  }

  private addFooter(quote: GeneratedQuote) {
    const pageHeight = this.doc.internal.pageSize.height;
    
    this.doc.setFontSize(8);
    this.doc.setTextColor(100, 100, 100);
    this.doc.text('Deze offerte is gegenereerd door AI en kan handmatig worden aangepast indien nodig.', 20, pageHeight - 20);
    this.doc.text('Voor vragen kunt u contact opnemen via info@skiper.nl of +31 6 12345678', 20, pageHeight - 15);
    this.doc.text(`Offerte ${quote.id} | Gegenereerd op ${this.formatDate(quote.generatedAt)}`, 20, pageHeight - 10);
  }

  private formatPrice(price: number): string {
    return new Intl.NumberFormat('nl-NL', {
      style: 'currency',
      currency: 'EUR'
    }).format(price);
  }

  private formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('nl-NL');
  }

  async downloadPDF(quote: GeneratedQuote, filename?: string): Promise<void> {
    const blob = await this.generatePDF(quote);
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = filename || `offerte-${quote.id}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url);
  }

  async openPDFInNewTab(quote: GeneratedQuote): Promise<void> {
    const blob = await this.generatePDF(quote);
    const url = URL.createObjectURL(blob);
    
    window.open(url, '_blank');
    
    // Clean up after a delay
    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 10000);
  }
}

export const advancedPDFGenerator = new AdvancedPDFGenerator();
