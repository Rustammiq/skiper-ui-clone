'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertCircle, Brain, CheckCircle, Loader2, MessageSquare, Zap } from 'lucide-react';
import { toast } from 'sonner';

interface CustomerContext {
  id: string;
  name: string;
  email: string;
  company?: string;
  industry?: string;
  previousInteractions?: Array<{
    date: string;
    type: 'email' | 'call' | 'meeting' | 'quote' | 'invoice';
    summary: string;
    sentiment?: 'positive' | 'neutral' | 'negative';
  }>;
  preferences?: {
    communicationStyle?: 'formal' | 'casual' | 'technical';
    preferredLanguage?: string;
    responseTime?: 'immediate' | 'same_day' | 'next_business_day';
  };
}

interface RPResponse {
  subject?: string;
  content: string;
  suggestions?: string[];
  confidence: number;
  generatedAt: string;
}

interface RPAnalysis {
  sentiment: 'positive' | 'neutral' | 'negative';
  urgency: 'low' | 'medium' | 'high';
  intent: 'question' | 'complaint' | 'purchase' | 'support' | 'feedback' | 'inquiry';
  keyTopics: string[];
  recommendedActions: string[];
}

export default function RPAgentPage() {
  const [isConfigured, setIsConfigured] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>('generate');

  // Generate Response state
  const [responseType, setResponseType] = useState<string>('email_reply');
  const [customerName, setCustomerName] = useState<string>('');
  const [customerEmail, setCustomerEmail] = useState<string>('');
  const [customerCompany, setCustomerCompany] = useState<string>('');
  const [originalMessage, setOriginalMessage] = useState<string>('');
  const [customInstructions, setCustomInstructions] = useState<string>('');
  const [generatedResponse, setGeneratedResponse] = useState<RPResponse | null>(null);

  // Analyze Message state
  const [messageToAnalyze, setMessageToAnalyze] = useState<string>('');
  const [analysisResult, setAnalysisResult] = useState<RPAnalysis | null>(null);

  // Check if RP Agent is configured
  useEffect(() => {
    checkConfiguration();
  }, []);

  const checkConfiguration = async() => {
    try {
      const response = await fetch('/api/ai/rp-agent');
      const data = await response.json();
      setIsConfigured(data.success && data.data.configured);
    } catch (error) {
      console.error('Failed to check RP Agent configuration:', error);
      setIsConfigured(false);
    }
  };

  const generateResponse = async() => {
    if (!customerName || !customerEmail) {
      toast.error('Vul minimaal naam en email van de klant in');
      return;
    }

    setIsLoading(true);
    try {
      const customer: CustomerContext = {
        id: `temp-${Date.now()}`,
        name: customerName,
        email: customerEmail,
        company: customerCompany || undefined,
      };

      const requestData = {
        action: 'generate_response',
        type: responseType,
        customer,
        context: {
          originalMessage: originalMessage || undefined,
          tone: 'professional' as const,
        },
        customInstructions: customInstructions || undefined,
      };

      const response = await fetch('/api/ai/rp-agent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      const data = await response.json();

      if (data.success) {
        setGeneratedResponse(data.data);
        toast.success('Response succesvol gegenereerd!');
      } else {
        console.error('API Error:', data.error);
        toast.error(`Fout bij het genereren van response: ${data.error || 'Onbekende fout'}`);
      }
    } catch (error) {
      console.error('Failed to generate response:', error);
      const errorMessage = error instanceof Error ? error.message : 'Onbekende fout opgetreden';
      toast.error(`Fout bij het genereren van response: ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  };

  const analyzeMessage = async() => {
    if (!messageToAnalyze.trim()) {
      toast.error('Voer een bericht in om te analyseren');
      return;
    }

    setIsLoading(true);
    try {
      const requestData = {
        action: 'analyze_message',
        message: messageToAnalyze,
      };

      const response = await fetch('/api/ai/rp-agent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      const data = await response.json();

      if (data.success) {
        setAnalysisResult(data.data);
        toast.success('Bericht succesvol geanalyseerd!');
      } else {
        throw new Error(data.error || 'Onbekende fout');
      }
    } catch (error) {
      console.error('Failed to analyze message:', error);
      toast.error(`Fout bij het analyseren van bericht: ${(error as Error).message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Gekopieerd naar klembord!');
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'bg-green-100 text-green-800';
      case 'negative': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-green-100 text-green-800';
    }
  };

  if (!isConfigured) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-6 w-6" />
              RP Agent - Response Automatisering
            </CardTitle>
            <CardDescription>
              Automatiseer je klantcommunicatie met AI-powered responses
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                RP Agent is niet geconfigureerd. Controleer of de GOOGLE_GEMINI_API_KEY environment variable is ingesteld.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Brain className="h-8 w-8" />
              RP Agent - CRM Response Automatisering
            </h1>
            <p className="text-muted-foreground mt-2">
              Genereer gepersonaliseerde responses en analyseer klantberichten met AI
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${isConfigured ? 'bg-green-500' : 'bg-yellow-500'}`} />
            <span className="text-sm text-muted-foreground">
              {isConfigured ? 'AI Model: Gemini 1.5 Flash' : 'Fallback Mode'}
            </span>
          </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="generate" className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            Response Genereren
          </TabsTrigger>
          <TabsTrigger value="analyze" className="flex items-center gap-2">
            <Brain className="h-4 w-4" />
            Bericht Analyseren
          </TabsTrigger>
        </TabsList>

        <TabsContent value="generate" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Gepersonaliseerde Response Genereren</CardTitle>
              <CardDescription>
                Genereer professionele responses gebaseerd op klantcontext en berichttype
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="responseType">Response Type</Label>
                  <Select value={responseType} onValueChange={setResponseType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select response type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="email_reply">Email Reply</SelectItem>
                      <SelectItem value="follow_up">Follow-up</SelectItem>
                      <SelectItem value="sales_pitch">Sales Pitch</SelectItem>
                      <SelectItem value="complaint_response">Complaint Response</SelectItem>
                      <SelectItem value="thank_you">Thank You</SelectItem>
                      <SelectItem value="reminder">Reminder</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="customerName">Klant Naam *</Label>
                  <Input
                    id="customerName"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Jan Jansen"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="customerEmail">Klant Email *</Label>
                  <Input
                    id="customerEmail"
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="jan@jansen.nl"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="customerCompany">Bedrijf</Label>
                  <Input
                    id="customerCompany"
                    value={customerCompany}
                    onChange={(e) => setCustomerCompany(e.target.value)}
                    placeholder="Jansen B.V."
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="originalMessage">Origineel Bericht (optioneel)</Label>
                <Textarea
                  id="originalMessage"
                  value={originalMessage}
                  onChange={(e) => setOriginalMessage(e.target.value)}
                  placeholder="Plak hier het originele klantbericht..."
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="customInstructions">Aangepaste Instructies (optioneel)</Label>
                <Textarea
                  id="customInstructions"
                  value={customInstructions}
                  onChange={(e) => setCustomInstructions(e.target.value)}
                  placeholder="Specifieke instructies voor de AI..."
                  rows={3}
                />
              </div>

              <Button
                onClick={generateResponse}
                disabled={isLoading}
                className="w-full md:w-auto"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Genereren...
                  </>
                ) : (
                  <>
                    <Zap className="mr-2 h-4 w-4" />
                    Response Genereren
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {generatedResponse && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  Gegenereerde Response
                </CardTitle>
                <CardDescription>
                  Gegeneerd op {new Date(generatedResponse.generatedAt).toLocaleString('nl-NL')}
                  <Badge
                    variant={generatedResponse.confidence > 0.5 ? 'default' : 'destructive'}
                    className="ml-2"
                  >
                    {generatedResponse.confidence > 0.5 ? 'AI Generated' : 'Fallback Response'}
                    ({(generatedResponse.confidence * 100).toFixed(0)}%)
                  </Badge>
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {generatedResponse.subject && (
                  <div>
                    <Label className="text-sm font-medium">Onderwerp:</Label>
                    <div className="mt-1 p-3 bg-muted rounded-md font-medium">
                      {generatedResponse.subject}
                    </div>
                  </div>
                )}

                <div>
                  <Label className="text-sm font-medium">Inhoud:</Label>
                  <div className="mt-1 p-3 bg-muted rounded-md whitespace-pre-wrap">
                    {generatedResponse.content}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2"
                    onClick={() => copyToClipboard(generatedResponse.content)}
                  >
                    Kopiëren naar klembord
                  </Button>
                </div>

                {generatedResponse.suggestions && generatedResponse.suggestions.length > 0 && (
                  <div>
                    <Label className="text-sm font-medium">Suggesties:</Label>
                    <ul className="mt-1 list-disc list-inside space-y-1">
                      {generatedResponse.suggestions.map((suggestion, index) => (
                        <li key={index} className="text-sm text-muted-foreground">
                          {suggestion}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="analyze" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Bericht Analyse</CardTitle>
              <CardDescription>
                Analyseer klantberichten voor sentiment, urgentie en intentie
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="messageToAnalyze">Bericht om te analyseren</Label>
                <Textarea
                  id="messageToAnalyze"
                  value={messageToAnalyze}
                  onChange={(e) => setMessageToAnalyze(e.target.value)}
                  placeholder="Plak hier het klantbericht om te analyseren..."
                  rows={6}
                />
              </div>

              <Button
                onClick={analyzeMessage}
                disabled={isLoading || !messageToAnalyze.trim()}
                className="w-full md:w-auto"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Analyseren...
                  </>
                ) : (
                  <>
                    <Brain className="mr-2 h-4 w-4" />
                    Bericht Analyseren
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {analysisResult && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5 text-blue-600" />
                  Analyse Resultaten
                  {analysisResult.keyTopics.includes('algemeen') && analysisResult.recommendedActions.includes('Neem contact op met de klant') && (
                    <Badge variant="destructive" className="ml-2">
                      Fallback Analysis
                    </Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label className="text-sm font-medium">Sentiment</Label>
                    <Badge className={`mt-1 ${getSentimentColor(analysisResult.sentiment)}`}>
                      {analysisResult.sentiment === 'positive' ? 'Positief' :
                        analysisResult.sentiment === 'negative' ? 'Negatief' : 'Neutraal'}
                    </Badge>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Urgentie</Label>
                    <Badge className={`mt-1 ${getUrgencyColor(analysisResult.urgency)}`}>
                      {analysisResult.urgency === 'high' ? 'Hoog' :
                        analysisResult.urgency === 'medium' ? 'Gemiddeld' : 'Laag'}
                    </Badge>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Intentie</Label>
                    <Badge variant="outline" className="mt-1">
                      {analysisResult.intent === 'question' ? 'Vraag' :
                        analysisResult.intent === 'complaint' ? 'Klacht' :
                          analysisResult.intent === 'purchase' ? 'Aankoop' :
                            analysisResult.intent === 'support' ? 'Support' :
                              analysisResult.intent === 'feedback' ? 'Feedback' : 'Informeren'}
                    </Badge>
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium">Belangrijke Onderwerpen</Label>
                  <div className="mt-1 flex flex-wrap gap-2">
                    {analysisResult.keyTopics.map((topic, index) => (
                      <Badge key={index} variant="secondary">
                        {topic}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium">Aanbevolen Acties</Label>
                  <ul className="mt-1 list-disc list-inside space-y-1">
                    {analysisResult.recommendedActions.map((action, index) => (
                      <li key={index} className="text-sm">
                        {action}
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
