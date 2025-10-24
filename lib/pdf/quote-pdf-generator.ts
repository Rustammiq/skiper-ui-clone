// lib/pdf/quote-pdf-generator.ts

import { GeneratedQuote } from '@/lib/ai/quote-generator';

export class QuotePDFGenerator {
  async generatePDF(quote: GeneratedQuote): Promise<Blob> {
    // In a real implementation, you would use a library like jsPDF or Puppeteer
    // For now, we'll create a simple HTML representation that can be printed as PDF
    
    const html = this.generateHTML(quote);
    const blob = new Blob([html], { type: 'text/html' });
    
    return blob;
  }

  private generateHTML(quote: GeneratedQuote): string {
    const formatPrice = (price: number) => {
      return new Intl.NumberFormat('nl-NL', {
        style: 'currency',
        currency: 'EUR'
      }).format(price);
    };

    const formatDate = (dateString: string) => {
      return new Date(dateString).toLocaleDateString('nl-NL');
    };

    return `
<!DOCTYPE html>
<html lang="nl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Offerte ${quote.id}</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
            background: white;
        }
        .header {
            border-bottom: 3px solid #e78a53;
            padding-bottom: 20px;
            margin-bottom: 30px;
        }
        .logo {
            font-size: 24px;
            font-weight: bold;
            color: #e78a53;
        }
        .quote-info {
            display: flex;
            justify-content: space-between;
            margin-top: 20px;
        }
        .quote-details {
            background: #f8f9fa;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
        }
        .customer-info {
            background: #e8f4fd;
            padding: 15px;
            border-radius: 8px;
            margin: 20px 0;
        }
        .items-table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
        }
        .items-table th,
        .items-table td {
            padding: 12px;
            text-align: left;
            border-bottom: 1px solid #ddd;
        }
        .items-table th {
            background: #f8f9fa;
            font-weight: bold;
        }
        .total-section {
            background: #f8f9fa;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
        }
        .total-row {
            display: flex;
            justify-content: space-between;
            margin: 5px 0;
        }
        .total-final {
            font-size: 18px;
            font-weight: bold;
            border-top: 2px solid #e78a53;
            padding-top: 10px;
            margin-top: 10px;
        }
        .terms {
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #ddd;
        }
        .terms ul {
            margin: 10px 0;
            padding-left: 20px;
        }
        .terms li {
            margin: 5px 0;
        }
        .ai-badge {
            background: #e78a53;
            color: white;
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 12px;
            font-weight: bold;
        }
        .confidence {
            background: #28a745;
            color: white;
            padding: 2px 6px;
            border-radius: 3px;
            font-size: 11px;
        }
        @media print {
            body { margin: 0; padding: 15px; }
            .no-print { display: none; }
        }
    </style>
</head>
<body>
    <div class="header">
        <div class="logo">Skiper</div>
        <div class="quote-info">
            <div>
                <h1>Offerte ${quote.id}</h1>
                <p><strong>Datum:</strong> ${formatDate(quote.generatedAt)}</p>
                <p><strong>Geldig tot:</strong> ${formatDate(quote.validUntil)}</p>
            </div>
            <div class="ai-badge">
                AI Generated
                <span class="confidence">${(quote.confidence * 100).toFixed(0)}%</span>
            </div>
        </div>
    </div>

    <div class="customer-info">
        <h3>Klant Informatie</h3>
        <p><strong>Naam:</strong> ${quote.customer.name}</p>
        ${quote.customer.email ? `<p><strong>Email:</strong> ${quote.customer.email}</p>` : ''}
        ${quote.customer.phone ? `<p><strong>Telefoon:</strong> ${quote.customer.phone}</p>` : ''}
        ${quote.customer.company ? `<p><strong>Bedrijf:</strong> ${quote.customer.company}</p>` : ''}
    </div>

    <div class="quote-details">
        <h3>Project: ${quote.title}</h3>
        <p>${quote.description}</p>
        ${quote.notes ? `<p><em><strong>AI Notities:</strong> ${quote.notes}</em></p>` : ''}
    </div>

    <table class="items-table">
        <thead>
            <tr>
                <th>Beschrijving</th>
                <th>Hoeveelheid</th>
                <th>Prijs per eenheid</th>
                <th>Totaal</th>
            </tr>
        </thead>
        <tbody>
            ${quote.items.map(item => `
                <tr>
                    <td>
                        <strong>${item.description}</strong>
                        ${item.notes ? `<br><small>${item.notes}</small>` : ''}
                        <br><small style="color: #666;">${item.category}</small>
                    </td>
                    <td>${item.quantity}</td>
                    <td>${formatPrice(item.unitPrice)}</td>
                    <td><strong>${formatPrice(item.totalPrice)}</strong></td>
                </tr>
            `).join('')}
        </tbody>
    </table>

    <div class="total-section">
        <div class="total-row">
            <span>Subtotaal:</span>
            <span>${formatPrice(quote.subtotal)}</span>
        </div>
        <div class="total-row">
            <span>BTW (${(quote.vatRate * 100).toFixed(0)}%):</span>
            <span>${formatPrice(quote.vatAmount)}</span>
        </div>
        <div class="total-row total-final">
            <span>TOTAAL:</span>
            <span>${formatPrice(quote.total)}</span>
        </div>
    </div>

    <div class="terms">
        <h3>Voorwaarden</h3>
        <ul>
            ${quote.terms.map(term => `<li>${term}</li>`).join('')}
        </ul>
    </div>

    <div style="margin-top: 40px; text-align: center; color: #666; font-size: 12px;">
        <p>Deze offerte is gegenereerd door AI en kan handmatig worden aangepast indien nodig.</p>
        <p>Voor vragen kunt u contact opnemen via info@skiper.nl of +31 6 12345678</p>
    </div>
</body>
</html>`;
  }

  async downloadPDF(quote: GeneratedQuote, filename?: string): Promise<void> {
    const blob = await this.generatePDF(quote);
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = filename || `offerte-${quote.id}.html`;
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

export const quotePDFGenerator = new QuotePDFGenerator();
