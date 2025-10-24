"use client";
import { useState, useEffect } from 'react';
import { useTheme } from '../../../contexts/ThemeContext';
import DashboardCard from "../components/DashboardCard";
import { 
  FileText, Euro, Target, Clock, Users, Zap, Download, Filter, Search, 
  Plus, ChevronDown, ExternalLink, Loader2, BarChart3, TrendingUp, 
  Brain, Send, MessageCircle, Eye, Edit, Trash2, Copy, RefreshCw
} from 'lucide-react';
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { quoteGenerator } from "@/lib/ai/quote-generator";
import { advancedPDFGenerator } from "@/lib/pdf/advanced-pdf-generator";
import { quoteEmailService } from "@/lib/email/quote-email-service";
import { whatsappService } from "@/lib/whatsapp/whatsapp-service";
import { customerDatabaseService } from "@/lib/database/customer-database";

export default function OffertesPage() {
  const { theme } = useTheme();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [offers, setOffers] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [selectedOffer, setSelectedOffer] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("overview");

  // Mock data voor offertes (uitgebreid met AI features)
  const mockOffers = [
    {
      id: 'Q20250001',
      title: 'Website redesign',
      client: 'Jan de Vries',
      clientId: 'cust-001',
      amount: 2500.00,
      status: 'sent',
      createdDate: '2025-01-20',
      dueDate: '2025-02-15',
      confidence: 0.95,
      aiGenerated: true,
      template: 'web-development',
      items: [
        { description: 'Website ontwikkeling', quantity: 8, unitPrice: 85, totalPrice: 680 },
        { description: 'Responsive design', quantity: 1, unitPrice: 200, totalPrice: 200 },
        { description: 'SEO optimalisatie', quantity: 1, unitPrice: 150, totalPrice: 150 }
      ],
      notes: 'AI gegenereerd op basis van spraakopname'
    },
    {
      id: 'Q20250002',
      title: 'Marketing campagne',
      client: 'Maria van der Berg',
      clientId: 'cust-002',
      amount: 1800.00,
      status: 'draft',
      createdDate: '2025-01-22',
      dueDate: '2025-02-20',
      confidence: 0.78,
      aiGenerated: true,
      template: 'consulting',
      items: [
        { description: 'Strategisch advies', quantity: 8, unitPrice: 150, totalPrice: 1200 },
        { description: 'Marktonderzoek', quantity: 4, unitPrice: 100, totalPrice: 400 }
      ],
      notes: 'Template toegepast: Consulting & Advies'
    },
    {
      id: 'Q20250003',
      title: 'E-commerce platform',
      client: 'Piet Bakker',
      clientId: 'cust-003',
      amount: 8500.00,
      status: 'accepted',
      createdDate: '2025-01-15',
      dueDate: '2025-03-01',
      confidence: 0.92,
      aiGenerated: true,
      template: 'e-commerce',
      items: [
        { description: 'E-commerce website ontwikkeling', quantity: 15, unitPrice: 95, totalPrice: 1425 },
        { description: 'Betaling integratie', quantity: 1, unitPrice: 200, totalPrice: 200 },
        { description: 'Product catalogus setup', quantity: 1, unitPrice: 50, totalPrice: 50 }
      ],
      notes: 'AI gegenereerd met foto analyse'
    }
  ];

  const stats = {
    total: 12,
    accepted: 8,
    sent: 3,
    draft: 1,
    avgValue: 4250,
    acceptanceRate: 67,
    aiGenerated: 9,
    avgConfidence: 88
  };

  // Load data on component mount
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const customersData = await customerDatabaseService.getCustomers();
        setCustomers(customersData);
        setOffers(mockOffers);
      } catch (error) {
        console.error('Error loading data:', error);
        toast.error('Fout bij laden van data');
      } finally {
        setIsLoading(false);
      }
    };
    
    loadData();
  }, []);

  // AI Actions
  const handleAIGenerate = async (offerId: string) => {
    try {
      const offer = offers.find(o => o.id === offerId);
      if (!offer) return;

      const customer = customers.find(c => c.id === offer.clientId);
      if (!customer) return;

      const quoteRequest = {
        title: offer.title,
        description: `Regenerate offer for ${offer.title}`,
        customerInfo: {
          name: customer.name,
          email: customer.email,
          phone: customer.phone,
          company: customer.company
        }
      };

      const newQuote = await quoteGenerator.generateQuote(quoteRequest);
      
      // Update the offer with new AI generated data
      setOffers(prev => prev.map(o => 
        o.id === offerId 
          ? { ...o, ...newQuote, aiGenerated: true, confidence: newQuote.confidence }
          : o
      ));
      
      toast.success('Offerte opnieuw gegenereerd met AI!');
    } catch (error) {
      console.error('Error regenerating offer:', error);
      toast.error('Fout bij AI regeneratie');
    }
  };

  const handleDownloadPDF = async (offer: any) => {
    try {
      const quoteData = {
        id: offer.id,
        title: offer.title,
        description: offer.title,
        customer: {
          name: offer.client,
          email: customers.find(c => c.id === offer.clientId)?.email || '',
          phone: customers.find(c => c.id === offer.clientId)?.phone || '',
          company: customers.find(c => c.id === offer.clientId)?.company || ''
        },
        items: offer.items || [],
        subtotal: offer.amount / 1.21,
        vatRate: 0.21,
        vatAmount: offer.amount - (offer.amount / 1.21),
        total: offer.amount,
        validUntil: offer.dueDate,
        terms: ['Offerte is 30 dagen geldig', 'Betaling binnen 14 dagen na factuur'],
        generatedAt: offer.createdDate,
        confidence: offer.confidence || 0.8
      };

      await advancedPDFGenerator.downloadPDF(quoteData, `offerte-${offer.id}.pdf`);
      toast.success('PDF gedownload!');
    } catch (error) {
      console.error('Error downloading PDF:', error);
      toast.error('Fout bij downloaden van PDF');
    }
  };

  const handleSendEmail = async (offer: any) => {
    try {
      const customer = customers.find(c => c.id === offer.clientId);
      if (!customer?.email) {
        toast.error('Geen email adres beschikbaar voor deze klant');
        return;
      }

      const quoteData = {
        id: offer.id,
        title: offer.title,
        description: offer.title,
        customer: {
          name: offer.client,
          email: customer.email,
          phone: customer.phone || '',
          company: customer.company || ''
        },
        items: offer.items || [],
        subtotal: offer.amount / 1.21,
        vatRate: 0.21,
        vatAmount: offer.amount - (offer.amount / 1.21),
        total: offer.amount,
        validUntil: offer.dueDate,
        terms: ['Offerte is 30 dagen geldig', 'Betaling binnen 14 dagen na factuur'],
        generatedAt: offer.createdDate,
        confidence: offer.confidence || 0.8
      };

      const success = await quoteEmailService.sendQuoteEmail(quoteData);
      if (success) {
        toast.success('Email verzonden!');
      } else {
        toast.error('Fout bij verzenden van email');
      }
    } catch (error) {
      console.error('Error sending email:', error);
      toast.error('Fout bij verzenden van email');
    }
  };

  const handleSendWhatsApp = async (offer: any) => {
    try {
      const customer = customers.find(c => c.id === offer.clientId);
      if (!customer?.phone) {
        toast.error('Geen telefoonnummer beschikbaar voor deze klant');
        return;
      }

      const quoteData = {
        id: offer.id,
        title: offer.title,
        description: offer.title,
        customer: {
          name: offer.client,
          email: customer.email || '',
          phone: customer.phone,
          company: customer.company || ''
        },
        items: offer.items || [],
        subtotal: offer.amount / 1.21,
        vatRate: 0.21,
        vatAmount: offer.amount - (offer.amount / 1.21),
        total: offer.amount,
        validUntil: offer.dueDate,
        terms: ['Offerte is 30 dagen geldig', 'Betaling binnen 14 dagen na factuur'],
        generatedAt: offer.createdDate,
        confidence: offer.confidence || 0.8
      };

      const success = await whatsappService.sendQuoteMessage(quoteData);
      if (success) {
        toast.success('WhatsApp bericht verzonden!');
      } else {
        toast.error('Fout bij verzenden van WhatsApp');
      }
    } catch (error) {
      console.error('Error sending WhatsApp:', error);
      toast.error('Fout bij verzenden van WhatsApp');
    }
  };

  const handleDuplicateOffer = (offer: any) => {
    const newOffer = {
      ...offer,
      id: `Q${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`,
      status: 'draft',
      createdDate: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    };
    
    setOffers(prev => [newOffer, ...prev]);
    toast.success('Offerte gedupliceerd!');
  };

  return (
    <div className="min-h-screen space-y-8 p-6 bg-background">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div className="flex-1 min-w-0">
          <h1 className="text-4xl font-bold text-foreground mb-2 flex items-center gap-3">
            Offertes Overzicht
            <Badge variant="secondary" className="bg-blue-100 text-blue-800">
              <Brain className="h-3 w-3 mr-1" />
              AI Powered
            </Badge>
          </h1>
          <p className="text-foreground/70 text-lg">
            Beheer, analyseer en optimaliseer je prijsvoorstellen met AI
          </p>
        </div>

        <div className="flex items-center gap-3 flex-1 sm:flex-none">
          <div className="relative flex-1 min-w-0 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-foreground/60" />
            <input
              type="text"
              placeholder="Zoek offertes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl text-foreground placeholder-white/60 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
          </div>

          <Button 
            variant="outline"
            onClick={async () => {
              setIsLoading(true);
              try {
                // Simulate AI analysis
                await new Promise(resolve => setTimeout(resolve, 2000));
                toast.success('AI analyse voltooid! Gevonden: 3 optimalisatie kansen', { duration: 3000 });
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
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Brain className="h-4 w-4 mr-2" />
            )}
            <span className="hidden sm:inline">AI Analyse</span>
            <span className="sm:hidden">AI</span>
          </Button>
          
          <Link href="/dashboard/quote-generator">
            <Button className="bg-orange-600 hover:bg-orange-700 text-white">
              <Plus className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">AI Nieuwe Offerte</span>
              <span className="sm:hidden">AI Nieuw</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <DashboardCard
          title="Totaal Offertes"
          value={stats.total}
          growth="15%"
          icon={<FileText className="h-5 w-5" />}
          description="Alle offertes dit jaar"
        />
        <DashboardCard
          title="AI Gegenereerd"
          value={stats.aiGenerated}
          growth="25%"
          icon={<Brain className="h-5 w-5" />}
          description="Door AI gegenereerd"
        />
        <DashboardCard
          title="Gem. Confidence"
          value={`${stats.avgConfidence}%`}
          growth="5%"
          icon={<Target className="h-5 w-5" />}
          description="AI vertrouwen"
        />
        <DashboardCard
          title="Acceptatie Ratio"
          value={`${stats.acceptanceRate}%`}
          growth="8%"
          icon={<TrendingUp className="h-5 w-5" />}
          description="Conversiepercentage"
        />
      </div>

      {/* Offers Table */}
      <div className="bg-white/10 dark:bg-accent/20 backdrop-blur-xl rounded-2xl border border-white/20 dark:border-border/50 overflow-hidden shadow-xl">
        <div className="px-6 py-4 border-b border-white/10 dark:border-border/50">
          <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
            Offertes Lijst ({mockOffers.length})
          </h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-white/5">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-foreground/80 uppercase tracking-wider">
                  ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-foreground/80 uppercase tracking-wider">
                  Offerte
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
            <tbody className="divide-y divide-white/10">
              {offers.map((offer) => (
                <tr key={offer.id} className="hover:bg-white/5 cursor-pointer transition-all duration-300 group">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-foreground/90 group-hover:text-foreground transition-colors">
                    {offer.id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="space-y-1">
                      <div className="text-sm font-medium text-foreground group-hover:text-primary transition-colors flex items-center gap-2">
                        {offer.title}
                        {offer.aiGenerated && (
                          <Badge variant="secondary" className="bg-blue-100 text-blue-800 text-xs">
                            <Brain className="h-3 w-3 mr-1" />
                            AI
                          </Badge>
                        )}
                      </div>
                      <div className="text-sm text-foreground/60">
                        {offer.client}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground group-hover:text-chart-2 transition-colors">
                    {new Intl.NumberFormat('nl-NL', {
                      style: 'currency',
                      currency: 'EUR'
                    }).format(offer.amount)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                      offer.status === 'accepted' 
                        ? 'bg-chart-2/20 text-chart-2 border border-green-500/30'
                        : offer.status === 'sent'
                        ? 'bg-primary/20 text-primary border border-primary/30'
                        : offer.status === 'draft'
                        ? 'bg-background0/20 text-muted-foreground border border-border/30'
                        : 'bg-red-500/20 text-red-300 border border-red-500/30'
                    }`}>
                      {offer.status === 'accepted' ? 'Geaccepteerd' : 
                       offer.status === 'sent' ? 'Verzonden' :
                       offer.status === 'draft' ? 'Concept' : 'Verlopen'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="space-y-1">
                      {offer.aiGenerated && (
                        <div className="flex items-center gap-2">
                          <Badge variant={offer.confidence > 0.8 ? "default" : "secondary"} className="text-xs">
                            {(offer.confidence * 100).toFixed(0)}% confidence
                          </Badge>
                        </div>
                      )}
                      <div className="text-xs text-foreground/60">
                        {offer.template && `Template: ${offer.template}`}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDownloadPDF(offer)}
                        className="h-8 w-8 p-0"
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleSendEmail(offer)}
                        className="h-8 w-8 p-0"
                      >
                        <Send className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleSendWhatsApp(offer)}
                        className="h-8 w-8 p-0"
                      >
                        <MessageCircle className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleAIGenerate(offer.id)}
                        className="h-8 w-8 p-0"
                      >
                        <RefreshCw className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDuplicateOffer(offer)}
                        className="h-8 w-8 p-0"
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}