"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import DashboardCard from "../components/DashboardCard";
import { toast } from "sonner";
import { 
  Users, 
  Mail, 
  Phone, 
  Building, 
  Plus,
  Search,
  Filter,
  MoreVertical,
  Brain,
  RefreshCw,
  Eye,
  Edit,
  Trash2,
  Star,
  TrendingUp,
  CheckCircle,
  AlertCircle,
  UserPlus,
  UserCheck,
  UserX
} from 'lucide-react';

interface Contact {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company: string;
  position?: string;
  status: 'active' | 'prospect' | 'customer' | 'vip' | 'inactive';
  lastContact?: string;
  aiInsights?: {
    engagementScore: number;
    preferredContact: 'email' | 'phone' | 'whatsapp';
    nextAction?: string;
    confidence: number;
  };
  tags?: string[];
  createdAt: string;
}

export default function ContactpersoonPage() {
  const [activeTab, setActiveTab] = useState("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedContact, setSelectedContact] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [contacts, setContacts] = useState<Contact[]>([
    {
      id: "1",
      name: "Jan de Vries",
      email: "jan@acme.com",
      phone: "+31612345678",
      company: "Acme Corporation",
      position: "CEO",
      status: "vip",
      lastContact: "2024-01-15",
      aiInsights: {
        engagementScore: 0.92,
        preferredContact: "email",
        nextAction: "Follow-up offerte bespreking",
        confidence: 0.88
      },
      tags: ["vip", "ceo", "hot-lead"],
      createdAt: "2024-01-10"
    },
    {
      id: "2",
      name: "Lisa Jansen",
      email: "lisa@techstart.nl",
      phone: "+31687654321",
      company: "TechStart B.V.",
      position: "CTO",
      status: "customer",
      lastContact: "2024-01-12",
      aiInsights: {
        engagementScore: 0.78,
        preferredContact: "whatsapp",
        nextAction: "Technische demo plannen",
        confidence: 0.85
      },
      tags: ["customer", "technical", "demo"],
      createdAt: "2024-01-05"
    },
    {
      id: "3",
      name: "Piet Bakker",
      email: "piet@innovatetech.com",
      phone: "+31611111111",
      company: "InnovateTech",
      position: "Project Manager",
      status: "prospect",
      lastContact: "2024-01-08",
      aiInsights: {
        engagementScore: 0.65,
        preferredContact: "phone",
        nextAction: "Offerte opvolgen",
        confidence: 0.72
      },
      tags: ["prospect", "project-manager", "follow-up"],
      createdAt: "2024-01-03"
    },
    {
      id: "4",
      name: "Maria van der Berg",
      email: "maria@startup.io",
      phone: "+31622222222",
      company: "Startup.io",
      position: "Founder",
      status: "active",
      lastContact: "2024-01-14",
      aiInsights: {
        engagementScore: 0.82,
        preferredContact: "email",
        nextAction: "Contract ondertekenen",
        confidence: 0.91
      },
      tags: ["founder", "startup", "contract"],
      createdAt: "2024-01-07"
    }
  ]);

  const handleAIGenerateInsights = (contactId: string) => {
    console.log(`AI generating insights for contact ${contactId}`);
  };

  const handleAISuggestAction = (contactId: string) => {
    console.log(`AI suggesting action for contact ${contactId}`);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'vip': return 'bg-yellow-100 text-yellow-800';
      case 'customer': return 'bg-green-100 text-green-800';
      case 'prospect': return 'bg-blue-100 text-blue-800';
      case 'active': return 'bg-purple-100 text-purple-800';
      case 'inactive': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'vip': return <Star className="h-3 w-3" />;
      case 'customer': return <UserCheck className="h-3 w-3" />;
      case 'prospect': return <UserPlus className="h-3 w-3" />;
      case 'active': return <Users className="h-3 w-3" />;
      case 'inactive': return <UserX className="h-3 w-3" />;
      default: return <Users className="h-3 w-3" />;
    }
  };

  return (
    <div className="space-y-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2 flex items-center gap-3">
          <Users className="h-8 w-8" />
          Contactpersonen
        </h1>
        <p className="text-foreground/70 text-lg">
          Beheer je contactpersonen en klantgegevens met AI inzichten
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <DashboardCard 
          title="Totaal Contacten" 
          value={156} 
          growth="12%" 
          icon={<Users className="h-5 w-5" />} 
        />
        <DashboardCard 
          title="Nieuwe Deze Maand" 
          value={23} 
          growth="8%" 
          icon={<UserPlus className="h-5 w-5" />} 
        />
        <DashboardCard 
          title="Actieve Contacten" 
          value={89} 
          icon={<UserCheck className="h-5 w-5" />} 
        />
        <DashboardCard 
          title="AI Inzichten" 
          value="94%" 
          growth="3%" 
          icon={<Brain className="h-5 w-5" />} 
        />
      </div>
      
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overzicht</TabsTrigger>
          <TabsTrigger value="contacts">Contacten</TabsTrigger>
          <TabsTrigger value="insights">AI Inzichten</TabsTrigger>
          <TabsTrigger value="actions">Acties</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="bg-muted/50 backdrop-blur-xl rounded-2xl p-6 border border-border/50 shadow-xl hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-foreground">
                Recent Toegevoegde Contacten
              </h2>
              <div className="flex items-center gap-2">
                <Button 
                  variant="outline"
                  onClick={async () => {
                    setIsLoading(true);
                    try {
                      // Simulate AI analysis
                      await new Promise(resolve => setTimeout(resolve, 2000));
                      toast.success('AI analyse voltooid! Gevonden: 5 contact optimalisaties', { duration: 3000 });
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
                  onClick={() => {
                    const newContact = {
                      id: `contact-${Date.now()}`,
                      name: 'Nieuwe Contact',
                      email: 'nieuw@voorbeeld.nl',
                      phone: '+31 6 12345678',
                      company: 'Nieuwe Bedrijf',
                      position: 'Manager',
                      status: 'prospect' as const,
                      lastContact: new Date().toISOString().split('T')[0],
                      aiInsights: {
                        engagementScore: 0.75,
                        preferredContact: 'email' as const,
                        nextAction: 'Follow-up email',
                        confidence: 0.85
                      },
                      tags: ['nieuw', 'ai'],
                      createdAt: new Date().toISOString().split('T')[0]
                    };
                    setContacts((prev: Contact[]) => [newContact, ...prev]);
                    toast.success('Nieuw contact aangemaakt!');
                  }}
                  className="bg-orange-600 hover:bg-orange-700 text-white"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  AI Nieuw Contact
                </Button>
              </div>
            </div>
            
            <div className="space-y-3">
              {contacts.slice(0, 3).map((contact) => (
                <div key={contact.id} className="flex items-center justify-between p-3 rounded-xl transition-colors bg-accent/30 hover:bg-accent/50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-chart-2 rounded-lg flex items-center justify-center relative">
                      <Users className="h-5 w-5 text-foreground" />
                      {contact.aiInsights && (
                        <div className="absolute -top-1 -right-1 w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                          <Brain className="h-2 w-2 text-white" />
                        </div>
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-foreground font-medium">{contact.name}</h3>
                        <Badge className={`text-xs ${getStatusColor(contact.status)}`}>
                          {getStatusIcon(contact.status)}
                          <span className="ml-1">{contact.status}</span>
                        </Badge>
                        {contact.aiInsights && (
                          <Badge variant="secondary" className="bg-blue-100 text-blue-800 text-xs">
                            AI {(contact.aiInsights.confidence * 100).toFixed(0)}%
                          </Badge>
                        )}
                      </div>
                      <p className="text-foreground/60 text-sm">{contact.company} - {contact.position}</p>
                      {contact.aiInsights && (
                        <p className="text-foreground/50 text-xs">
                          Engagement: {(contact.aiInsights.engagementScore * 100).toFixed(0)}% | 
                          Volgende: {contact.aiInsights.nextAction}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Mail className="h-4 w-4" />
                    <Phone className="h-4 w-4" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="contacts">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Alle Contacten
                </CardTitle>
                <CardDescription>
                  Beheer je contactpersonen met AI ondersteuning
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {contacts.map((contact) => (
                    <div key={contact.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-chart-2 rounded-lg flex items-center justify-center relative">
                          <Users className="h-6 w-6 text-white" />
                          {contact.aiInsights && (
                            <div className="absolute -top-1 -right-1 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                              <Brain className="h-3 w-3 text-white" />
                            </div>
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-medium">{contact.name}</h3>
                            <Badge className={`text-xs ${getStatusColor(contact.status)}`}>
                              {getStatusIcon(contact.status)}
                              <span className="ml-1">{contact.status}</span>
                            </Badge>
                            {contact.aiInsights && (
                              <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                                AI {(contact.aiInsights.confidence * 100).toFixed(0)}%
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">{contact.company} - {contact.position}</p>
                          <div className="flex items-center gap-4 mt-1">
                            <span className="text-sm text-muted-foreground">{contact.email}</span>
                            <span className="text-sm text-muted-foreground">{contact.phone}</span>
                            {contact.lastContact && (
                              <span className="text-sm text-muted-foreground">
                                Laatste contact: {new Date(contact.lastContact).toLocaleDateString('nl-NL')}
                              </span>
                            )}
                          </div>
                          {contact.aiInsights && (
                            <div className="flex items-center gap-4 mt-1">
                              <span className="text-xs text-muted-foreground">
                                Engagement: {(contact.aiInsights.engagementScore * 100).toFixed(0)}%
                              </span>
                              <span className="text-xs text-muted-foreground">
                                Voorkeur: {contact.aiInsights.preferredContact}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setSelectedContact(contact.id)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleAIGenerateInsights(contact.id)}
                        >
                          <RefreshCw className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleAISuggestAction(contact.id)}
                        >
                          <Brain className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="insights">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5" />
                  AI Inzichten
                </CardTitle>
                <CardDescription>
                  AI-gegenereerde inzichten over je contactpersonen
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {contacts.filter(c => c.aiInsights).map((contact) => (
                    <div key={contact.id} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-medium">{contact.name}</h3>
                        <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                          AI {(contact.aiInsights!.confidence * 100).toFixed(0)}% vertrouwen
                        </Badge>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">Engagement Score</p>
                          <p className="text-2xl font-bold">{(contact.aiInsights!.engagementScore * 100).toFixed(0)}%</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">Voorkeur Contact</p>
                          <p className="text-lg font-semibold capitalize">{contact.aiInsights!.preferredContact}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">Volgende Actie</p>
                          <p className="text-sm">{contact.aiInsights!.nextAction}</p>
                        </div>
                      </div>
                      <div className="mt-3 flex items-center gap-2">
                        <Button size="sm" variant="outline">
                          <RefreshCw className="h-4 w-4 mr-1" />
                          AI Heranalyseer
                        </Button>
                        <Button size="sm" variant="outline">
                          <Eye className="h-4 w-4 mr-1" />
                          Details
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="actions">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5" />
                  AI Voorgestelde Acties
                </CardTitle>
                <CardDescription>
                  Acties gebaseerd op AI analyse van je contactpersonen
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {contacts.filter(c => c.aiInsights?.nextAction).map((contact) => (
                    <div key={contact.id} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-medium">{contact.name}</h3>
                        <Badge variant="secondary" className="bg-green-100 text-green-800">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          AI Aanbeveling
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">{contact.aiInsights!.nextAction}</p>
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="outline">
                          <Mail className="h-4 w-4 mr-1" />
                          Email
                        </Button>
                        <Button size="sm" variant="outline">
                          <Phone className="h-4 w-4 mr-1" />
                          Bellen
                        </Button>
                        <Button size="sm" variant="outline">
                          <RefreshCw className="h-4 w-4 mr-1" />
                          AI Heranalyseer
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