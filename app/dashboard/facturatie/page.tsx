"use client";
import { useState, useEffect } from 'react';
import DashboardCard from "../components/DashboardCard";
import InvoiceForm from "../components/InvoiceForm";
import InvoiceDetailsModal from "../components/InvoiceDetailsModal";
import { 
  FileText, Euro, CheckCircle, Clock, AlertTriangle, Send, Plus, Search, 
  Brain, MessageCircle, Download, RefreshCw, Zap, TrendingUp, Bot, Edit, Eye, Trash2
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { InvoicePageSkeleton } from "@/components/ui/page-skeleton";
import { toast } from "sonner";
import { quoteEmailService } from "@/lib/email/quote-email-service";
import { whatsappService } from "@/lib/whatsapp/whatsapp-service";
import { customerDatabaseService } from "@/lib/database/customer-database";
import { Invoice, InvoiceItem } from "@/types/database";

export default function FacturatiePage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);

  // Load data from API
  const loadInvoices = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/invoices');
      if (response.ok) {
        const data = await response.json();
        setInvoices(data.invoices || []);
      } else {
        throw new Error('Failed to load invoices');
      }
    } catch (error) {
      console.error('Error loading invoices:', error);
      toast.error('Fout bij laden van facturen');
    } finally {
      setIsLoading(false);
    }
  };

  const loadCustomers = async () => {
    try {
      const customersData = await customerDatabaseService.getCustomers();
      setCustomers(customersData);
    } catch (error) {
      console.error('Error loading customers:', error);
    }
  };

  // Load data on component mount
  useEffect(() => {
    loadInvoices();
    loadCustomers();
  }, []);

  // Calculate stats from real data
  const stats = {
    total: invoices.length,
    paid: invoices.filter(i => i.status === 'paid').length,
    pending: invoices.filter(i => i.status === 'pending').length,
    overdue: invoices.filter(i => i.status === 'overdue').length,
    totalAmount: invoices.reduce((sum, i) => sum + i.amount, 0),
    paidAmount: invoices.filter(i => i.status === 'paid').reduce((sum, i) => sum + i.amount, 0),
    pendingAmount: invoices.filter(i => ['pending', 'overdue'].includes(i.status)).reduce((sum, i) => sum + i.amount, 0),
    aiGenerated: invoices.filter(i => i.ai_generated).length,
    avgConfidence: invoices.filter(i => i.ai_generated && i.confidence).length > 0 
      ? Math.round(invoices.filter(i => i.ai_generated && i.confidence).reduce((sum, i) => sum + (i.confidence || 0), 0) / invoices.filter(i => i.ai_generated && i.confidence).length * 100)
      : 0
  };

  // Filter invoices based on search term
  const filteredInvoices = invoices.filter(invoice => 
    invoice.invoice_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
    invoice.customer?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    invoice.title?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Consistent number formatting to prevent hydration errors
  const formatCurrency = (amount: number) => {
    return `€${amount.toLocaleString('nl-NL', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  };

  // Invoice form handlers
  const handleSaveInvoice = async (invoiceData: any) => {
    try {
      const url = editingInvoice ? `/api/invoices/${editingInvoice.id}` : '/api/invoices';
      const method = editingInvoice ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(invoiceData),
      });

      if (response.ok) {
        await loadInvoices(); // Reload invoices
        toast.success(editingInvoice ? 'Factuur bijgewerkt!' : 'Factuur aangemaakt!');
        setIsFormOpen(false);
        setEditingInvoice(null);
      } else {
        throw new Error('Failed to save invoice');
      }
    } catch (error) {
      console.error('Error saving invoice:', error);
      toast.error('Fout bij opslaan van factuur');
    }
  };

  const handleEditInvoice = (invoice: Invoice) => {
    setEditingInvoice(invoice);
    setIsFormOpen(true);
  };

  const handleViewInvoice = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setIsDetailsOpen(true);
  };

  const handleDeleteInvoice = async (invoice: Invoice) => {
    if (!confirm('Weet je zeker dat je deze factuur wilt verwijderen?')) return;
    
    try {
      const response = await fetch(`/api/invoices/${invoice.id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await loadInvoices(); // Reload invoices
        toast.success('Factuur verwijderd!');
        setIsDetailsOpen(false);
        setSelectedInvoice(null);
      } else {
        throw new Error('Failed to delete invoice');
      }
    } catch (error) {
      console.error('Error deleting invoice:', error);
      toast.error('Fout bij verwijderen van factuur');
    }
  };

  // AI Actions
  const handleSendReminder = async (invoice: Invoice) => {
    try {
      const customer = customers.find(c => c.id === invoice.customer_id);
      if (!customer) return;

      if (invoice.status === 'overdue') {
        // Send overdue reminder
        const message = `Herinnering: Factuur ${invoice.invoice_number} van €${invoice.amount.toFixed(2)} is vervallen. Gelieve zo snel mogelijk te betalen.`;
        await whatsappService.sendQuickMessage(customer.phone || '', message);
        toast.success('Herinnering verzonden via WhatsApp!');
      } else {
        // Send payment reminder
        const message = `Vriendelijke herinnering: Factuur ${invoice.invoice_number} van €${invoice.amount.toFixed(2)} is binnenkort vervallen.`;
        await whatsappService.sendQuickMessage(customer.phone || '', message);
        toast.success('Herinnering verzonden via WhatsApp!');
      }
    } catch (error) {
      console.error('Error sending reminder:', error);
      toast.error('Fout bij verzenden van herinnering');
    }
  };

  const handleSendInvoice = async (invoice: Invoice) => {
    try {
      const customer = customers.find(c => c.id === invoice.customer_id);
      if (!customer?.email) {
        toast.error('Geen email adres beschikbaar voor deze klant');
        return;
      }

      // Create invoice data for email
      const invoiceData = {
        id: invoice.invoice_number,
        title: invoice.title || `Factuur ${invoice.invoice_number}`,
        description: invoice.description || `Factuur voor ${customer.name}`,
        customer: {
          name: customer.name,
          email: customer.email,
          phone: customer.phone || '',
          company: customer.company || ''
        },
        items: (invoice.items || []).map(item => ({
          id: Math.random().toString(36).substr(2, 9),
          description: item.name,
          quantity: item.quantity,
          unitPrice: item.price,
          totalPrice: item.total,
          category: 'service'
        })),
        subtotal: invoice.subtotal || (invoice.amount / 1.21),
        vatRate: invoice.vat_rate || 0.21,
        vatAmount: invoice.vat_amount || (invoice.amount - (invoice.amount / 1.21)),
        total: invoice.amount,
        validUntil: invoice.due_date,
        terms: ['Betaling binnen 14 dagen na factuur', 'Bij late betaling worden rentekosten in rekening gebracht'],
        generatedAt: invoice.created_at,
        confidence: invoice.confidence || 0.8
      };

      const success = await quoteEmailService.sendQuoteEmail(invoiceData, 'quote-sent');
      if (success) {
        toast.success('Factuur verzonden via email!');
      } else {
        toast.error('Fout bij verzenden van factuur');
      }
    } catch (error) {
      console.error('Error sending invoice:', error);
      toast.error('Fout bij verzenden van factuur');
    }
  };

  const handleAIGenerateInvoice = async (invoiceId: string) => {
    try {
      const invoice = invoices.find(i => i.id === invoiceId);
      if (!invoice) return;

      const customer = customers.find(c => c.id === invoice.customer_id);
      if (!customer) return;

      // Simulate AI invoice generation
      const updatedInvoice = {
        ...invoice,
        ai_generated: true,
        confidence: 0.9 + Math.random() * 0.1,
        items: [
          { name: 'AI gegenereerd item 1', description: 'Beschrijving van AI item 1', quantity: 1, price: invoice.amount * 0.4, total: invoice.amount * 0.4 },
          { name: 'AI gegenereerd item 2', description: 'Beschrijving van AI item 2', quantity: 1, price: invoice.amount * 0.6, total: invoice.amount * 0.6 }
        ]
      };

      const response = await fetch(`/api/invoices/${invoiceId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedInvoice),
      });

      if (response.ok) {
        await loadInvoices(); // Reload invoices
        toast.success('Factuur opnieuw gegenereerd met AI!');
      } else {
        throw new Error('Failed to update invoice');
      }
    } catch (error) {
      console.error('Error generating invoice:', error);
      toast.error('Fout bij AI generatie');
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid':
        return <CheckCircle className="h-4 w-4 text-chart-2" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-400" />;
      case 'overdue':
        return <AlertTriangle className="h-4 w-4 text-red-400" />;
      case 'sent':
        return <Send className="h-4 w-4 text-blue-400" />;
      case 'draft':
        return <FileText className="h-4 w-4 text-gray-400" />;
      default:
        return <FileText className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-chart-2 text-chart-2';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'overdue':
        return 'bg-red-100 text-red-800';
      case 'sent':
        return 'bg-blue-100 text-blue-800';
      case 'draft':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-background text-muted-foreground';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'paid':
        return 'Betaald';
      case 'pending':
        return 'Openstaand';
      case 'overdue':
        return 'Vervallen';
      case 'sent':
        return 'Verzonden';
      case 'draft':
        return 'Concept';
      case 'cancelled':
        return 'Geannuleerd';
      default:
        return 'Onbekend';
    }
  };

  // Show loading skeleton while data is being fetched
  if (isLoading && invoices.length === 0) {
    return <InvoicePageSkeleton />;
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div className="flex-1 min-w-0">
          <h1 className="text-3xl font-bold text-foreground mb-2 flex items-center gap-3">
            Facturatie Overzicht
            <Badge variant="secondary" className="bg-blue-100 text-blue-800">
              <Brain className="h-3 w-3 mr-1" />
              AI Powered
            </Badge>
          </h1>
          <p className="text-foreground/70 text-lg">
            Beheer je facturen en betalingen met AI automatisering
          </p>
        </div>

        <div className="flex items-center gap-3 flex-1 sm:flex-none">
          <div className="relative flex-1 min-w-0 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-foreground/60" />
            <input
              type="text"
              placeholder="Zoek facturen..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-white/20 rounded-lg bg-white/10 backdrop-blur-xl text-foreground placeholder-white/60 focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
            />
          </div>

          <Button 
            variant="outline"
            onClick={async () => {
              setIsLoading(true);
              try {
                // Simulate AI analysis
                await new Promise(resolve => setTimeout(resolve, 2000));
                toast.success('AI analyse voltooid! Gevonden: 2 betalingsrisico\'s en 3 optimalisatie kansen', { duration: 3000 });
              } catch (error) {
                toast.error('Fout bij AI analyse');
              } finally {
                setIsLoading(false);
              }
            }}
            disabled={isLoading}
            className="border-primary text-primary hover:bg-primary/10"
          >
            {isLoading ? (
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Brain className="h-4 w-4 mr-2" />
            )}
            <span className="hidden sm:inline">AI Analyse</span>
            <span className="sm:hidden">AI</span>
          </Button>
          
          <Button 
            onClick={() => {
              setEditingInvoice(null);
              setIsFormOpen(true);
            }}
            className="bg-orange-600 hover:bg-orange-700 text-foreground"
          >
            <Plus className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Nieuwe Factuur</span>
            <span className="sm:hidden">Nieuw</span>
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <DashboardCard
          title="Totaal Facturen"
          value={stats.total}
          growth="15%"
          icon={<FileText className="h-5 w-5" />}
          description="Alle facturen"
        />
        <DashboardCard
          title="AI Gegenereerd"
          value={stats.aiGenerated}
          growth="30%"
          icon={<Brain className="h-5 w-5" />}
          description="Door AI gegenereerd"
        />
        <DashboardCard
          title="Gem. Confidence"
          value={`${stats.avgConfidence}%`}
          growth="8%"
          icon={<TrendingUp className="h-5 w-5" />}
          description="AI vertrouwen"
        />
        <DashboardCard
          title="Openstaand"
          value={stats.pending + stats.overdue}
          growth="5%"
          icon={<Clock className="h-5 w-5" />}
          description="Wachtend op betaling"
        />
      </div>

      {/* Financial Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <DashboardCard
          title="Totale Waarde"
          value={formatCurrency(stats.totalAmount)}
          growth="18%"
          icon={<Euro className="h-5 w-5" />}
          description="Alle facturen"
        />
        <DashboardCard
          title="Ontvangen"
          value={formatCurrency(stats.paidAmount)}
          growth="22%"
          icon={<CheckCircle className="h-5 w-5" />}
          description="Betaalde facturen"
        />
        <DashboardCard
          title="Openstaand"
          value={formatCurrency(stats.pendingAmount)}
          growth="8%"
          icon={<Clock className="h-5 w-5" />}
          description="Nog te ontvangen"
        />
      </div>

      {/* Invoices Table */}
      <div className="bg-muted/50 backdrop-blur-xl rounded-lg border border-border/50 overflow-hidden">
        <div className="px-6 py-4 border-b border-border/50">
          <h3 className="text-lg font-semibold text-foreground">
            Facturen Lijst ({filteredInvoices.length})
          </h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-accent/80">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-foreground/80 uppercase tracking-wider">
                  Factuur #
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-foreground/80 uppercase tracking-wider">
                  Klant
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-foreground/80 uppercase tracking-wider">
                  Bedrag
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-foreground/80 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-foreground/80 uppercase tracking-wider">
                  AI Info
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-foreground/80 uppercase tracking-wider">
                  Acties
                </th>
              </tr>
            </thead>
            <tbody className="bg-muted/30 divide-y divide-gray-700/50">
              {filteredInvoices.map((invoice) => (
                <tr key={invoice.id} className="hover:bg-accent/30 cursor-pointer">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-foreground">
                    {invoice.invoice_number}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-foreground flex items-center gap-2">
                    {invoice.customer?.name || 'Onbekende klant'}
                    {invoice.ai_generated && (
                      <Badge variant="secondary" className="bg-blue-100 text-blue-800 text-xs">
                        <Brain className="h-3 w-3 mr-1" />
                        AI
                      </Badge>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                    {formatCurrency(invoice.amount)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(invoice.status)}`}>
                      {getStatusIcon(invoice.status)}
                      <span className="ml-1">{getStatusText(invoice.status)}</span>
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="space-y-1">
                      {invoice.ai_generated && (
                        <div className="flex items-center gap-2">
                          <Badge variant={invoice.confidence && invoice.confidence > 0.8 ? "default" : "secondary"} className="text-xs">
                            {invoice.confidence ? `${(invoice.confidence * 100).toFixed(0)}% confidence` : 'AI Generated'}
                          </Badge>
                        </div>
                      )}
                      <div className="text-xs text-foreground/60">
                        {invoice.template && `Template: ${invoice.template}`}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleViewInvoice(invoice)}
                        className="h-8 w-8 p-0"
                        title="Bekijken"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEditInvoice(invoice)}
                        className="h-8 w-8 p-0"
                        title="Bewerken"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleSendInvoice(invoice)}
                        className="h-8 w-8 p-0"
                        title="Verzenden"
                      >
                        <Send className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleSendReminder(invoice)}
                        className="h-8 w-8 p-0"
                        title="Herinnering"
                      >
                        <MessageCircle className="h-4 w-4" />
                      </Button>
                      {invoice.ai_generated && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleAIGenerateInvoice(invoice.id)}
                          className="h-8 w-8 p-0"
                          title="AI Regenereren"
                        >
                          <RefreshCw className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      <InvoiceForm
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingInvoice(null);
        }}
        invoice={editingInvoice}
        onSave={handleSaveInvoice}
      />

      <InvoiceDetailsModal
        isOpen={isDetailsOpen}
        onClose={() => {
          setIsDetailsOpen(false);
          setSelectedInvoice(null);
        }}
        invoice={selectedInvoice}
        onEdit={handleEditInvoice}
        onSend={handleSendInvoice}
        onDelete={selectedInvoice ? () => handleDeleteInvoice(selectedInvoice) : undefined}
      />
    </div>
  );
}