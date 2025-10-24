"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import DashboardCard from "../components/DashboardCard";
import { 
  MessageSquare, 
  Send, 
  Users, 
  Clock, 
  Plus,
  Brain,
  RefreshCw,
  Bot,
  Zap,
  FileText,
  Eye,
  TrendingUp,
  CheckCircle,
  AlertCircle,
  Phone,
  Search,
  Filter,
  MoreVertical
} from 'lucide-react';

interface WhatsAppConversation {
  id: string;
  contactName: string;
  contactNumber: string;
  lastMessage: string;
  timestamp: string;
  status: 'online' | 'offline' | 'typing';
  unreadCount: number;
  aiGenerated?: boolean;
  confidence?: number;
  tags?: string[];
}

interface WhatsAppTemplate {
  id: string;
  name: string;
  message: string;
  category: string;
  aiOptimized?: boolean;
  performance?: {
    usage: number;
    responseRate: number;
  };
}

export default function WhatsappPage() {
  const [activeTab, setActiveTab] = useState("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [conversations, setConversations] = useState<WhatsAppConversation[]>([
    {
      id: "1",
      contactName: "Jan de Vries",
      contactNumber: "+31612345678",
      lastMessage: "Hoi, ik heb een vraag over de offerte...",
      timestamp: "2 min geleden",
      status: "online",
      unreadCount: 2,
      aiGenerated: true,
      confidence: 0.85,
      tags: ["offerte", "klant"]
    },
    {
      id: "2",
      contactName: "Lisa Jansen",
      contactNumber: "+31687654321",
      lastMessage: "Bedankt voor de snelle reactie!",
      timestamp: "15 min geleden",
      status: "offline",
      unreadCount: 0,
      aiGenerated: false,
      tags: ["bevestiging"]
    },
    {
      id: "3",
      contactName: "Piet Bakker",
      contactNumber: "+31611111111",
      lastMessage: "Wanneer kunnen we afspreken?",
      timestamp: "1 uur geleden",
      status: "typing",
      unreadCount: 1,
      aiGenerated: true,
      confidence: 0.92,
      tags: ["afspraak", "klant"]
    },
    {
      id: "4",
      contactName: "Maria van der Berg",
      contactNumber: "+31622222222",
      lastMessage: "De offerte ziet er goed uit, ik ga er over nadenken",
      timestamp: "3 uur geleden",
      status: "offline",
      unreadCount: 0,
      aiGenerated: true,
      confidence: 0.78,
      tags: ["offerte", "prospect"]
    }
  ]);

  const templates: WhatsAppTemplate[] = [
    {
      id: "welcome",
      name: "Welkomstbericht",
      message: "Hallo! Welkom bij Skiper. Hoe kunnen we je vandaag helpen?",
      category: "Algemeen",
      aiOptimized: true,
      performance: { usage: 45, responseRate: 78 }
    },
    {
      id: "quote-ready",
      name: "Offerte Klaar",
      message: "Je offerte is klaar! Bekijk hem hier: [link]. Deze is geldig tot [datum].",
      category: "Offerte",
      aiOptimized: true,
      performance: { usage: 23, responseRate: 85 }
    },
    {
      id: "follow-up",
      name: "Follow-up",
      message: "Hoi [naam], hoe gaat het met de offerte? Heb je nog vragen?",
      category: "Follow-up",
      aiOptimized: false,
      performance: { usage: 12, responseRate: 65 }
    }
  ];

  const handleSendMessage = (conversationId: string) => {
    console.log(`Sending message to conversation ${conversationId}:`, newMessage);
    setNewMessage("");
  };

  const handleAIGenerateResponse = (conversationId: string) => {
    console.log(`AI generating response for conversation ${conversationId}`);
  };

  const handleAIOptimizeTemplate = (templateId: string) => {
    console.log(`AI optimizing template ${templateId}`);
  };

  return (
    <div className="space-y-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2 flex items-center gap-3">
          <MessageSquare className="h-8 w-8" />
          WhatsApp Communicatie
        </h1>
        <p className="text-foreground/70 text-lg">
          Beheer je WhatsApp berichten en automatisering met AI
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <DashboardCard 
          title="Berichten Verzonden" 
          value={456} 
          growth="28%" 
          icon={<Send className="h-5 w-5" />} 
        />
        <DashboardCard 
          title="Response Rate" 
          value="78%" 
          growth="12%" 
          icon={<MessageSquare className="h-5 w-5" />} 
        />
        <DashboardCard 
          title="Actieve Chats" 
          value={23} 
          icon={<Users className="h-5 w-5" />} 
        />
        <DashboardCard 
          title="AI Vertrouwen" 
          value="87%" 
          growth="5%" 
          icon={<Brain className="h-5 w-5" />} 
        />
      </div>
      
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overzicht</TabsTrigger>
          <TabsTrigger value="conversations">Gesprekken</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="automation">Automatisering</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="bg-muted/50 backdrop-blur-xl rounded-2xl p-6 border border-border/50 shadow-xl hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-foreground">
                Recente WhatsApp Gesprekken
              </h2>
              <div className="flex items-center gap-2">
                <Button 
                  variant="outline"
                  onClick={async () => {
                    setIsLoading(true);
                    try {
                      // Simulate AI analysis
                      await new Promise(resolve => setTimeout(resolve, 2000));
                      toast.success('AI analyse voltooid! Gevonden: 3 conversatie optimalisaties', { duration: 3000 });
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
                    const newConversation = {
                      id: `conv-${Date.now()}`,
                      contactName: 'Nieuwe Contact',
                      contactNumber: '+31 6 12345678',
                      lastMessage: 'AI gegenereerd bericht',
                      timestamp: 'Nu',
                      status: 'online' as const,
                      unreadCount: 0,
                      aiGenerated: true,
                      confidence: 0.9,
                      tags: ['nieuw', 'ai']
                    };
                    setConversations(prev => [newConversation, ...prev]);
                    toast.success('Nieuw WhatsApp gesprek aangemaakt!');
                  }}
                  className="bg-orange-600 hover:bg-orange-700 text-white"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  AI Nieuw Bericht
                </Button>
              </div>
            </div>
            
            <div className="space-y-3">
              {conversations.slice(0, 3).map((conversation) => (
                <div key={conversation.id} className="flex items-center justify-between p-3 rounded-xl transition-colors bg-accent/30 hover:bg-accent/50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-chart-2 rounded-lg flex items-center justify-center relative">
                      <MessageSquare className="h-5 w-5 text-foreground" />
                      {conversation.aiGenerated && (
                        <div className="absolute -top-1 -right-1 w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                          <Brain className="h-2 w-2 text-white" />
                        </div>
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-foreground font-medium">{conversation.contactName}</h3>
                        {conversation.aiGenerated && (
                          <Badge variant="secondary" className="bg-blue-100 text-blue-800 text-xs">
                            AI {(conversation.confidence! * 100).toFixed(0)}%
                          </Badge>
                        )}
                      </div>
                      <p className="text-foreground/60 text-sm">{conversation.lastMessage}</p>
                      {conversation.tags && (
                        <div className="flex gap-1 mt-1">
                          {conversation.tags.map((tag) => (
                            <Badge key={tag} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-foreground text-sm font-medium">{conversation.timestamp}</p>
                    {conversation.unreadCount > 0 && (
                      <Badge variant="destructive" className="text-xs">
                        {conversation.unreadCount}
                      </Badge>
                    )}
                    <div className={`w-2 h-2 rounded-full mt-1 ${
                      conversation.status === 'online' ? 'bg-green-500' : 
                      conversation.status === 'typing' ? 'bg-yellow-500' : 'bg-gray-400'
                    }`}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="conversations">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  WhatsApp Gesprekken
                </CardTitle>
                <CardDescription>
                  Beheer je WhatsApp gesprekken met AI ondersteuning
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {conversations.map((conversation) => (
                    <div key={conversation.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-chart-2 rounded-lg flex items-center justify-center relative">
                          <MessageSquare className="h-6 w-6 text-white" />
                          {conversation.aiGenerated && (
                            <div className="absolute -top-1 -right-1 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                              <Brain className="h-3 w-3 text-white" />
                            </div>
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-medium">{conversation.contactName}</h3>
                            {conversation.aiGenerated && (
                              <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                                AI {(conversation.confidence! * 100).toFixed(0)}%
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">{conversation.lastMessage}</p>
                          <div className="flex items-center gap-4 mt-1">
                            <span className="text-sm text-muted-foreground">
                              {conversation.contactNumber}
                            </span>
                            <span className="text-sm text-muted-foreground">
                              {conversation.timestamp}
                            </span>
                            {conversation.unreadCount > 0 && (
                              <Badge variant="destructive" className="text-xs">
                                {conversation.unreadCount} ongelezen
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setSelectedConversation(conversation.id)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleAIGenerateResponse(conversation.id)}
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
                  WhatsApp Templates
                </CardTitle>
                <CardDescription>
                  Beheer je WhatsApp templates met AI optimalisatie
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {templates.map((template) => (
                    <div key={template.id} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-medium">{template.name}</h3>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{template.category}</Badge>
                          {template.aiOptimized && (
                            <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                              <Brain className="h-3 w-3 mr-1" />
                              AI
                            </Badge>
                          )}
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">{template.message}</p>
                      {template.performance && (
                        <div className="flex items-center gap-4 mb-3 text-xs text-muted-foreground">
                          <span>Gebruik: {template.performance.usage}x</span>
                          <span>Response: {template.performance.responseRate}%</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="outline">
                          <Eye className="h-4 w-4 mr-1" />
                          Bekijk
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleAIOptimizeTemplate(template.id)}
                        >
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

        <TabsContent value="automation">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5" />
                  WhatsApp Automatisering
                </CardTitle>
                <CardDescription>
                  Configureer AI-gebaseerde automatisering voor WhatsApp
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium">Auto-Response</h3>
                      <Badge variant="secondary" className="bg-green-100 text-green-800">
                        Actief
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">
                      Automatische AI responses voor veelgestelde vragen
                    </p>
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline">
                        <RefreshCw className="h-4 w-4 mr-1" />
                        AI Trainen
                      </Button>
                      <Button size="sm" variant="outline">
                        <Eye className="h-4 w-4 mr-1" />
                        Instellingen
                      </Button>
                    </div>
                  </div>

                  <div className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium">Offerte Notificaties</h3>
                      <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                        Actief
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">
                      Automatische WhatsApp notificaties bij nieuwe offertes
                    </p>
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline">
                        <RefreshCw className="h-4 w-4 mr-1" />
                        AI Optimaliseer
                      </Button>
                      <Button size="sm" variant="outline">
                        <Eye className="h-4 w-4 mr-1" />
                        Instellingen
                      </Button>
                    </div>
                  </div>

                  <div className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium">Follow-up Campagnes</h3>
                      <Badge variant="outline">
                        Inactief
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">
                      Geautomatiseerde follow-up berichten voor prospects
                    </p>
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline">
                        <Zap className="h-4 w-4 mr-1" />
                        Activeren
                      </Button>
                      <Button size="sm" variant="outline">
                        <Eye className="h-4 w-4 mr-1" />
                        Instellingen
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}