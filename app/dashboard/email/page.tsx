"use client";
import { useState, useEffect } from 'react';
import DashboardCard from "../components/DashboardCard";
import { 
  Mail, Send, Eye, MousePointer, Plus, Search, Brain, Bot, Zap, 
  RefreshCw, MessageCircle, FileText, TrendingUp, Target
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { quoteEmailService } from "@/lib/email/quote-email-service";
import { customerDatabaseService } from "@/lib/database/customer-database";

export default function EmailPage() {
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  // Handlers
  const handleCreateCampaign = () => {
    const newCampaign = {
      id: `C${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`,
      name: 'AI Gegenereerde Campagne',
      subject: 'AI-Powered Email Campaign',
      recipients: 0,
      sent: 0,
      opened: 0,
      clicked: 0,
      openRate: 0,
      clickRate: 0,
      aiGenerated: true,
      confidence: 0.85,
      template: 'ai-generated',
      status: 'draft',
      createdAt: new Date().toISOString().split('T')[0],
      sentAt: null
    };
    
    setCampaigns(prev => [newCampaign, ...prev]);
    toast.success('Nieuwe AI campagne aangemaakt!');
  };

  // Mock data voor email campagnes (uitgebreid met AI features)
  const mockCampaigns = [
    {
      id: 'C20250001',
      name: 'Welkom Nieuwe Klanten',
      subject: 'Welkom bij Skiper - AI-Powered Business Solutions',
      recipients: 156,
      sent: 156,
      opened: 38,
      clicked: 12,
      openRate: 24.5,
      clickRate: 7.7,
      aiGenerated: true,
      confidence: 0.92,
      template: 'welcome',
      status: 'sent',
      createdAt: '2025-01-21',
      sentAt: '2025-01-21'
    },
    {
      id: 'C20250002',
      name: 'Maandelijkse Nieuwsbrief',
      subject: 'Januari Update: Nieuwe AI Features',
      recipients: 89,
      sent: 89,
      opened: 16,
      clicked: 3,
      openRate: 18.2,
      clickRate: 3.4,
      aiGenerated: true,
      confidence: 0.88,
      template: 'newsletter',
      status: 'sent',
      createdAt: '2025-01-14',
      sentAt: '2025-01-14'
    },
    {
      id: 'C20250003',
      name: 'Product Update',
      subject: 'Nieuwe AI Offerte Generator beschikbaar!',
      recipients: 234,
      sent: 234,
      opened: 74,
      clicked: 18,
      openRate: 31.8,
      clickRate: 7.7,
      aiGenerated: false,
      confidence: 0.0,
      template: null,
      status: 'sent',
      createdAt: '2025-01-07',
      sentAt: '2025-01-07'
    },
    {
      id: 'C20250004',
      name: 'Offerte Herinnering',
      subject: 'Herinnering: Offerte Q20250001 verloopt binnenkort',
      recipients: 12,
      sent: 12,
      opened: 8,
      clicked: 2,
      openRate: 66.7,
      clickRate: 16.7,
      aiGenerated: true,
      confidence: 0.95,
      template: 'reminder',
      status: 'sent',
      createdAt: '2025-01-20',
      sentAt: '2025-01-20'
    }
  ];

  const stats = {
    totalSent: 491,
    totalOpened: 136,
    totalClicked: 35,
    avgOpenRate: 27.7,
    avgClickRate: 8.7,
    aiGenerated: 3,
    avgConfidence: 92
  };

  // Load data on component mount
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const customersData = await customerDatabaseService.getCustomers();
        const templatesData = quoteEmailService.getAvailableTemplates();
        
        setCustomers(customersData);
        setTemplates(templatesData);
        setCampaigns(mockCampaigns);
      } catch (error) {
        console.error('Error loading data:', error);
        toast.error('Fout bij laden van data');
      } finally {
        setIsLoading(false);
      }
    };
    
    loadData();
  }, []);

  const handleAIGenerateCampaign = async (campaignId: string) => {
    try {
      const campaign = campaigns.find(c => c.id === campaignId);
      if (!campaign) return;

      // Simulate AI campaign generation
      const newCampaign = {
        ...campaign,
        aiGenerated: true,
        confidence: 0.9 + Math.random() * 0.1,
        subject: `AI Generated: ${campaign.subject}`,
        openRate: campaign.openRate + Math.random() * 10,
        clickRate: campaign.clickRate + Math.random() * 2
      };

      setCampaigns(prev => prev.map(c => c.id === campaignId ? newCampaign : c));
      toast.success('Campagne opnieuw gegenereerd met AI!');
    } catch (error) {
      console.error('Error generating campaign:', error);
      toast.error('Fout bij AI generatie');
    }
  };

  const handleSendTestEmail = async (campaignId: string) => {
    try {
      const campaign = campaigns.find(c => c.id === campaignId);
      if (!campaign) return;

      // Simulate sending test email
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast.success('Test email verzonden!');
    } catch (error) {
      console.error('Error sending test email:', error);
      toast.error('Fout bij verzenden van test email');
    }
  };

  return (
    <div className="space-y-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2 flex items-center gap-3">
          Email Communicatie
          <Badge variant="secondary" className="bg-blue-100 text-blue-800">
            <Brain className="h-3 w-3 mr-1" />
            AI Powered
          </Badge>
        </h1>
        <p className="text-foreground/70 text-lg">
          Beheer je email communicatie en campagnes met AI automatisering
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <DashboardCard 
          title="Verzonden" 
          value={stats.totalSent} 
          growth="32%" 
          icon={<Send className="h-5 w-5" />}
          description="Totaal verzonden emails"
        />
        <DashboardCard 
          title="Open Rate" 
          value={`${stats.avgOpenRate}%`} 
          growth="8%" 
          icon={<Eye className="h-5 w-5" />}
          description="Gemiddelde open rate"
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
          icon={<TrendingUp className="h-5 w-5" />}
          description="AI vertrouwen"
        />
      </div>
      
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overzicht</TabsTrigger>
          <TabsTrigger value="campaigns">Campagnes</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="bg-muted/50 backdrop-blur-xl rounded-2xl p-6 border border-border/50 shadow-xl hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-foreground">
                Recente Email Campagnes
              </h2>
              <div className="flex items-center gap-2">
                <Button 
                  variant="outline"
                  onClick={async () => {
                    setIsLoading(true);
                    try {
                      // Simulate AI analysis
                      await new Promise(resolve => setTimeout(resolve, 2000));
                      toast.success('AI analyse voltooid! Gevonden: 4 optimalisatie kansen voor campagnes', { duration: 3000 });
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
                  AI Analyse
                </Button>
                <Button 
                  onClick={handleCreateCampaign}
                  className="bg-orange-600 hover:bg-orange-700 text-white"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  AI Nieuwe Campagne
                </Button>
              </div>
            </div>
            
            <div className="space-y-3">
              {campaigns.map((campaign) => (
                <div key={campaign.id} className="flex items-center justify-between p-3 rounded-xl transition-colors bg-accent/30 hover:bg-accent/50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center">
                      <Mail className="h-5 w-5 text-foreground" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-foreground font-medium">{campaign.name}</h3>
                        {campaign.aiGenerated && (
                          <Badge variant="secondary" className="bg-blue-100 text-blue-800 text-xs">
                            <Brain className="h-3 w-3 mr-1" />
                            AI
                          </Badge>
                        )}
                      </div>
                      <p className="text-foreground/60 text-sm">Verzonden naar {campaign.recipients} ontvangers</p>
                      <p className="text-foreground/50 text-xs">{campaign.subject}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-foreground text-sm font-medium">{campaign.openRate}% open rate</p>
                      {campaign.aiGenerated && (
                        <Badge variant={campaign.confidence > 0.8 ? "default" : "secondary"} className="text-xs">
                          {(campaign.confidence * 100).toFixed(0)}%
                        </Badge>
                      )}
                    </div>
                    <p className="text-foreground/60 text-xs">{campaign.clickRate}% click rate</p>
                    <p className="text-foreground/60 text-xs">
                      {new Date(campaign.sentAt).toLocaleDateString('nl-NL')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="campaigns">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5" />
                  AI Email Campagnes
                </CardTitle>
                <CardDescription>
                  Beheer en optimaliseer je email campagnes met AI
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {campaigns.map((campaign) => (
                    <div key={campaign.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-orange-500 rounded-lg flex items-center justify-center">
                          <Mail className="h-6 w-6 text-white" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-medium">{campaign.name}</h3>
                            {campaign.aiGenerated && (
                              <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                                <Brain className="h-3 w-3 mr-1" />
                                AI Generated
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">{campaign.subject}</p>
                          <div className="flex items-center gap-4 mt-1">
                            <span className="text-sm text-muted-foreground">
                              {campaign.recipients} ontvangers
                            </span>
                            <span className="text-sm text-muted-foreground">
                              {campaign.openRate}% open rate
                            </span>
                            <span className="text-sm text-muted-foreground">
                              {campaign.clickRate}% click rate
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleSendTestEmail(campaign.id)}
                        >
                          <Send className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleAIGenerateCampaign(campaign.id)}
                        >
                          <RefreshCw className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="templates">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Email Templates
                </CardTitle>
                <CardDescription>
                  Beheer je email templates voor verschillende doeleinden
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {templates.map((template) => (
                    <div key={template.id} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-medium">{template.name}</h3>
                        <Badge variant="outline">{template.id}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">{template.subject}</p>
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="outline">
                          <Eye className="h-4 w-4 mr-1" />
                          Bekijk
                        </Button>
                        <Button size="sm" variant="outline">
                          <RefreshCw className="h-4 w-4 mr-1" />
                          AI Optimaliseer
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}