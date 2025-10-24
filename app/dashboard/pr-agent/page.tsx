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
import { AlertCircle, BarChart3, Brain, CheckCircle, Clock, Eye, GitPullRequest, Loader2, MessageSquare, Settings, TrendingUp, Zap } from 'lucide-react';
import { toast } from 'sonner';

interface PRContext {
  owner: string;
  repo: string;
  pull_number: number;
  title?: string;
  body?: string;
}

interface PRAnalysis {
  overall_score: number;
  summary: string;
  strengths: string[];
  concerns: string[];
  recommendations: string[];
  files_analyzed: number;
  lines_changed: number;
  complexity_score: number;
  security_issues: number;
  performance_issues: number;
}

interface PRReview {
  review_type: 'approve' | 'request_changes' | 'comment';
  summary: string;
  details: string;
  suggestions: Array<{
    file: string;
    type: string;
    severity: string;
    title: string;
    description: string;
    suggestion: string;
  }>;
  confidence: number;
  generatedAt: string;
}

export default function PRAgentPage() {
  const [isConfigured, setIsConfigured] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>('analyze');

  // Analyze PR state
  const [repoOwner, setRepoOwner] = useState<string>('');
  const [repoName, setRepoName] = useState<string>('');
  const [prNumber, setPrNumber] = useState<string>('');
  const [prAnalysis, setPrAnalysis] = useState<PRAnalysis | null>(null);

  // Generate Review state
  const [reviewContext, setReviewContext] = useState<PRContext | null>(null);
  const [generatedReview, setGeneratedReview] = useState<PRReview | null>(null);

  // PR Description state
  const [descriptionContext, setDescriptionContext] = useState<PRContext | null>(null);
  const [generatedDescription, setGeneratedDescription] = useState<string>('');

  // Check if PR Agent is configured
  useEffect(() => {
    checkConfiguration();
  }, []);

  const checkConfiguration = async() => {
    try {
      const response = await fetch('/api/ai/pr-agent');
      const data = await response.json();
      setIsConfigured(data.success && data.data.configured);
    } catch (error) {
      console.error('Failed to check PR Agent configuration:', error);
      setIsConfigured(false);
    }
  };

  const analyzePR = async() => {
    if (!repoOwner || !repoName || !prNumber) {
      toast.error('Vul alle velden in: eigenaar, repository en PR nummer');
      return;
    }

    setIsLoading(true);
    try {
      const requestData = {
        action: 'analyze_pr',
        owner: repoOwner,
        repo: repoName,
        pull_number: parseInt(prNumber),
      };

      const response = await fetch('/api/ai/pr-agent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      const data = await response.json();

      if (data.success) {
        setPrAnalysis(data.data);
        setReviewContext({ owner: repoOwner, repo: repoName, pull_number: parseInt(prNumber) });
        toast.success('PR succesvol geanalyseerd!');
      } else {
        throw new Error(data.error || 'Onbekende fout');
      }
    } catch (error) {
      console.error('Failed to analyze PR:', error);
      toast.error(`Fout bij het analyseren van PR: ${(error as Error).message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const generateReview = async() => {
    if (!reviewContext) {
      toast.error('Analyseer eerst een PR voordat je een review genereert');
      return;
    }

    setIsLoading(true);
    try {
      const requestData = {
        action: 'generate_review',
        ...reviewContext,
      };

      const response = await fetch('/api/ai/pr-agent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      const data = await response.json();

      if (data.success) {
        setGeneratedReview(data.data);
        toast.success('Review succesvol gegenereerd!');
      } else {
        throw new Error(data.error || 'Onbekende fout');
      }
    } catch (error) {
      console.error('Failed to generate review:', error);
      toast.error(`Fout bij het genereren van review: ${(error as Error).message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const postReviewToGitHub = async() => {
    if (!reviewContext || !generatedReview) {
      toast.error('Genereer eerst een review voordat je deze post');
      return;
    }

    setIsLoading(true);
    try {
      const requestData = {
        action: 'post_review',
        context: reviewContext,
        review: generatedReview,
      };

      const response = await fetch('/api/ai/pr-agent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      const data = await response.json();

      if (data.success) {
        toast.success('Review succesvol gepost naar GitHub!');
      } else {
        throw new Error(data.error || 'Onbekende fout');
      }
    } catch (error) {
      console.error('Failed to post review:', error);
      toast.error(`Fout bij het posten van review: ${(error as Error).message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const generateDescription = async() => {
    if (!repoOwner || !repoName || !prNumber) {
      toast.error('Vul alle velden in: eigenaar, repository en PR nummer');
      return;
    }

    setIsLoading(true);
    try {
      const requestData = {
        action: 'describe_pr',
        owner: repoOwner,
        repo: repoName,
        pull_number: parseInt(prNumber),
      };

      const response = await fetch('/api/ai/pr-agent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      const data = await response.json();

      if (data.success) {
        setGeneratedDescription(data.data.description);
        setDescriptionContext({ owner: repoOwner, repo: repoName, pull_number: parseInt(prNumber) });
        toast.success('Beschrijving succesvol gegenereerd!');
      } else {
        throw new Error(data.error || 'Onbekende fout');
      }
    } catch (error) {
      console.error('Failed to generate description:', error);
      toast.error(`Fout bij het genereren van beschrijving: ${(error as Error).message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const getSentimentColor = (score: number) => {
    if (score >= 80) {return 'bg-green-100 text-green-800';}
    if (score >= 60) {return 'bg-yellow-100 text-yellow-800';}
    return 'bg-red-100 text-red-800';
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-blue-100 text-blue-800';
    }
  };

  if (!isConfigured) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GitPullRequest className="h-6 w-6" />
              PR Agent - AI Code Reviews
            </CardTitle>
            <CardDescription>
              Automatiseer je code review proces met AI-powered analyses en suggesties
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                PR Agent is niet geconfigureerd. Controleer of de GITHUB_TOKEN en GOOGLE_GEMINI_API_KEY environment variables zijn ingesteld.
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
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <GitPullRequest className="h-8 w-8" />
          PR Agent - AI Code Reviews
        </h1>
        <p className="text-muted-foreground mt-2">
          Analyseer pull requests, genereer reviews en verbeter je code kwaliteit met AI
        </p>
      </div>

      {/* PR Input Section */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Pull Request Details</CardTitle>
          <CardDescription>
            Voer de details van de pull request in die je wilt analyseren
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="repoOwner">Repository Owner *</Label>
              <Input
                id="repoOwner"
                value={repoOwner}
                onChange={(e) => setRepoOwner(e.target.value)}
                placeholder="bijv. microsoft"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="repoName">Repository Naam *</Label>
              <Input
                id="repoName"
                value={repoName}
                onChange={(e) => setRepoName(e.target.value)}
                placeholder="bijv. vscode"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="prNumber">PR Nummer *</Label>
              <Input
                id="prNumber"
                type="number"
                value={prNumber}
                onChange={(e) => setPrNumber(e.target.value)}
                placeholder="bijv. 12345"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="analyze" className="flex items-center gap-2">
            <Eye className="h-4 w-4" />
            Analyse
          </TabsTrigger>
          <TabsTrigger value="review" className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            Review
          </TabsTrigger>
          <TabsTrigger value="describe" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Beschrijving
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Analytics
          </TabsTrigger>
        </TabsList>

        <TabsContent value="analyze" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>PR Analyse</CardTitle>
              <CardDescription>
                Analyseer de kwaliteit, security en onderhoudbaarheid van de pull request
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button
                onClick={analyzePR}
                disabled={isLoading || !repoOwner || !repoName || !prNumber}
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
                    PR Analyseren
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {prAnalysis && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5 text-blue-600" />
                  Analyse Resultaten
                </CardTitle>
                <CardDescription>
                  Gedetailleerde analyse van de pull request kwaliteit
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className={`inline-flex items-center px-3 py-1 rounded-full text-lg font-bold ${getSentimentColor(prAnalysis.overall_score)}`}>
                      {prAnalysis.overall_score}/100
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">Overall Score</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{prAnalysis.files_analyzed}</div>
                    <p className="text-sm text-muted-foreground">Bestanden</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{prAnalysis.lines_changed}</div>
                    <p className="text-sm text-muted-foreground">Regels gewijzigd</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{prAnalysis.security_issues}</div>
                    <p className="text-sm text-muted-foreground">Security Issues</p>
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium">Samenvatting</Label>
                  <p className="mt-1 text-sm">{prAnalysis.summary}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-green-700">Sterktes</Label>
                    <ul className="mt-1 space-y-1">
                      {prAnalysis.strengths.map((strength, index) => (
                        <li key={index} className="text-sm flex items-start gap-2">
                          <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                          {strength}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <Label className="text-sm font-medium text-orange-700">Zorgen</Label>
                    <ul className="mt-1 space-y-1">
                      {prAnalysis.concerns.map((concern, index) => (
                        <li key={index} className="text-sm flex items-start gap-2">
                          <AlertCircle className="h-4 w-4 text-orange-600 mt-0.5 flex-shrink-0" />
                          {concern}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <Label className="text-sm font-medium text-blue-700">Aanbevelingen</Label>
                    <ul className="mt-1 space-y-1">
                      {prAnalysis.recommendations.map((rec, index) => (
                        <li key={index} className="text-sm flex items-start gap-2">
                          <Zap className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                          {rec}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="review" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>AI Review Genereren</CardTitle>
              <CardDescription>
                Genereer een gedetailleerde code review met suggesties voor verbetering
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button
                onClick={generateReview}
                disabled={isLoading || !reviewContext}
                className="w-full md:w-auto"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Genereren...
                  </>
                ) : (
                  <>
                    <MessageSquare className="mr-2 h-4 w-4" />
                    Review Genereren
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {generatedReview && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    Gegenereerde Review
                  </CardTitle>
                  <CardDescription>
                    Gegeneerd op {new Date(generatedReview.generatedAt).toLocaleString('nl-NL')}
                    <Badge variant="outline" className="ml-2">
                      Confidence: {(generatedReview.confidence * 100).toFixed(0)}%
                    </Badge>
                    <Badge variant={generatedReview.review_type === 'approve' ? 'default' : 'secondary'} className="ml-2">
                      {generatedReview.review_type === 'approve' ? 'Goedkeuren' :
                        generatedReview.review_type === 'request_changes' ? 'Wijzigingen Vereist' : 'Commentaar'}
                    </Badge>
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium">Review Samenvatting</Label>
                    <p className="mt-1 text-sm">{generatedReview.summary}</p>
                  </div>

                  <div>
                    <Label className="text-sm font-medium">Gedetailleerde Review</Label>
                    <div className="mt-1 p-4 bg-muted rounded-md whitespace-pre-wrap text-sm">
                      {generatedReview.details}
                    </div>
                  </div>

                  {generatedReview.suggestions && generatedReview.suggestions.length > 0 && (
                    <div>
                      <Label className="text-sm font-medium">Specifieke Suggesties</Label>
                      <div className="mt-2 space-y-3">
                        {generatedReview.suggestions.map((suggestion, index) => (
                          <div key={index} className="border rounded-lg p-3">
                            <div className="flex items-center gap-2 mb-2">
                              <Badge className={getSeverityColor(suggestion.severity)}>
                                {suggestion.severity}
                              </Badge>
                              <Badge variant="outline">{suggestion.type}</Badge>
                              <span className="text-sm font-medium">{suggestion.title}</span>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">{suggestion.description}</p>
                            <p className="text-sm"><strong>Suggestie:</strong> {suggestion.suggestion}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button onClick={postReviewToGitHub} variant="outline" disabled={isLoading}>
                      <GitPullRequest className="mr-2 h-4 w-4" />
                      Post naar GitHub
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => navigator.clipboard.writeText(generatedReview.details)}
                    >
                      Kopiëren
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        <TabsContent value="describe" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>PR Beschrijving Genereren</CardTitle>
              <CardDescription>
                Genereer een duidelijke beschrijving voor pull requests zonder goede beschrijving
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button
                onClick={generateDescription}
                disabled={isLoading || !repoOwner || !repoName || !prNumber}
                className="w-full md:w-auto"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Genereren...
                  </>
                ) : (
                  <>
                    <Settings className="mr-2 h-4 w-4" />
                    Beschrijving Genereren
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {generatedDescription && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  Gegenereerde Beschrijving
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-sm font-medium">Beschrijving</Label>
                  <div className="mt-1 p-4 bg-muted rounded-md whitespace-pre-wrap">
                    {generatedDescription}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2"
                    onClick={() => navigator.clipboard.writeText(generatedDescription)}
                  >
                    Kopiëren naar klembord
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">PR Reviews Deze Week</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">24</div>
                <p className="text-xs text-muted-foreground">
                  +12% van vorige week
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Gemiddelde Score</CardTitle>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">78/100</div>
                <p className="text-xs text-muted-foreground">
                  +5% verbetering
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Review Tijd</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">3.2m</div>
                <p className="text-xs text-muted-foreground">
                  -0.8m sneller
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>PR Kwaliteit Trends</CardTitle>
              <CardDescription>
                Ontwikkeling van code kwaliteit over tijd
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="text-sm">Hoog (80-100)</span>
                  </div>
                  <span className="text-sm font-medium">65%</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                    <span className="text-sm">Gemiddeld (60-79)</span>
                  </div>
                  <span className="text-sm font-medium">28%</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <span className="text-sm">Laag (&lt;60)</span>
                  </div>
                  <span className="text-sm font-medium">7%</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Meest Actieve Repositories</CardTitle>
              <CardDescription>
                Top repositories met meeste PR activiteit
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <GitPullRequest className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">my-skiper-ui-clone</p>
                      <p className="text-xs text-muted-foreground">innovars_lab</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">12 PRs</p>
                    <p className="text-xs text-muted-foreground">Score: 82</p>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <GitPullRequest className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">api-service</p>
                      <p className="text-xs text-muted-foreground">company</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">8 PRs</p>
                    <p className="text-xs text-muted-foreground">Score: 76</p>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <GitPullRequest className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">frontend-components</p>
                      <p className="text-xs text-muted-foreground">design-team</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">6 PRs</p>
                    <p className="text-xs text-muted-foreground">Score: 89</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Review Automatisering</CardTitle>
              <CardDescription>
                Mate van automatisering in je review proces
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Automatische Reviews</span>
                    <span>78%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div className="bg-primary h-2 rounded-full" style={{ width: '78%' }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Security Scans</span>
                    <span>92%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div className="bg-green-500 h-2 rounded-full" style={{ width: '92%' }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Performance Analysis</span>
                    <span>65%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div className="bg-blue-500 h-2 rounded-full" style={{ width: '65%' }}></div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
