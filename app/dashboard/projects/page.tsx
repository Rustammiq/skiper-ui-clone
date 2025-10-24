"use client";
import { useState, useEffect } from 'react';
import { useTheme } from "../../../contexts/ThemeContext";
import DashboardCard from "../components/DashboardCard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  FolderOpen, 
  Users, 
  Clock, 
  CheckCircle, 
  Plus, 
  Search,
  Brain,
  RefreshCw,
  Eye,
  Edit,
  Trash2,
  TrendingUp,
  AlertCircle,
  Calendar,
  DollarSign,
  Target,
  Zap
} from 'lucide-react';
import { toast } from "sonner";

interface Project {
  id: string;
  name: string;
  customer: string;
  status: 'active' | 'completed' | 'planning' | 'on-hold' | 'cancelled';
  startDate: string;
  endDate: string;
  budget: number;
  progress: number;
  aiInsights?: {
    riskScore: number;
    predictedCompletion: string;
    recommendedActions: string[];
    confidence: number;
  };
  team?: string[];
  priority: 'low' | 'medium' | 'high' | 'urgent';
  tags?: string[];
}

export default function ProjectsPage() {
  const { theme } = useTheme();

  // Consistent number formatting to prevent hydration errors
  const formatCurrency = (amount: number) => {
    return `€${amount.toLocaleString('nl-NL', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  };
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState("overview");
  const [isLoading, setIsLoading] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);

  // Mock data voor projecten
  const mockProjects: Project[] = [
    {
      id: 'P20250001',
      name: 'Website Redesign',
      customer: 'Jan de Vries',
      status: 'active',
      startDate: '2025-01-01',
      endDate: '2025-03-01',
      budget: 2500.00,
      progress: 65,
      priority: 'high',
      team: ['John Doe', 'Jane Smith'],
      aiInsights: {
        riskScore: 0.2,
        predictedCompletion: '2025-02-28',
        recommendedActions: ['Code review plannen', 'Testing versnellen'],
        confidence: 0.85
      },
      tags: ['website', 'redesign', 'frontend']
    },
    {
      id: 'P20250002',
      name: 'E-commerce Platform',
      customer: 'Piet Bakker',
      status: 'active',
      startDate: '2025-01-15',
      endDate: '2025-04-15',
      budget: 8500.00,
      progress: 30,
      priority: 'urgent',
      team: ['Mike Johnson', 'Sarah Wilson', 'Tom Brown'],
      aiInsights: {
        riskScore: 0.4,
        predictedCompletion: '2025-05-01',
        recommendedActions: ['Extra developer toevoegen', 'Scope verkleinen'],
        confidence: 0.78
      },
      tags: ['ecommerce', 'platform', 'backend']
    },
    {
      id: 'P20250003',
      name: 'Logo Design',
      customer: 'Lisa Jansen',
      status: 'planning',
      startDate: '2025-02-01',
      endDate: '2025-02-15',
      budget: 750.00,
      progress: 0,
      priority: 'medium',
      team: ['Alice Cooper'],
      aiInsights: {
        riskScore: 0.1,
        predictedCompletion: '2025-02-10',
        recommendedActions: ['Moodboard maken', 'Klant interview plannen'],
        confidence: 0.92
      },
      tags: ['design', 'logo', 'branding']
    },
    {
      id: 'P20250004',
      name: 'Mobile App Development',
      customer: 'Maria van der Berg',
      status: 'on-hold',
      startDate: '2025-01-20',
      endDate: '2025-06-20',
      budget: 15000.00,
      progress: 15,
      priority: 'medium',
      team: ['David Lee', 'Emma Davis'],
      aiInsights: {
        riskScore: 0.6,
        predictedCompletion: '2025-07-15',
        recommendedActions: ['Project herstarten', 'Budget herzien'],
        confidence: 0.65
      },
      tags: ['mobile', 'app', 'development']
    }
  ];

  // Initialize projects state with mock data
  useEffect(() => {
    setProjects(mockProjects);
  }, []);

  const stats = {
    total: 8,
    active: 4,
    completed: 3,
    planning: 1,
    onHold: 1,
    totalBudget: 25600,
    avgBudget: 3200,
    aiInsights: 94
  };

  const handleAIGenerateInsights = (projectId: string) => {
    console.log(`AI generating insights for project ${projectId}`);
  };

  const handleAIOptimizeProject = (projectId: string) => {
    console.log(`AI optimizing project ${projectId}`);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-orange-100 text-orange-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'planning': return 'bg-blue-100 text-blue-800';
      case 'on-hold': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRiskColor = (riskScore: number) => {
    if (riskScore < 0.3) return 'text-green-600';
    if (riskScore < 0.6) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div className="flex-1 min-w-0">
          <h1 className="text-3xl font-bold text-foreground mb-2 flex items-center gap-3">
            <FolderOpen className="h-8 w-8" />
            Projecten Overzicht
          </h1>
          <p className="text-foreground/70">
            Beheer je projecten en voortgang met AI inzichten
          </p>
        </div>

        <div className="flex items-center gap-3 flex-1 sm:flex-none">
          <div className="relative flex-1 min-w-0 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-foreground/60" />
            <input
              type="text"
              placeholder="Zoek projecten..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-white/20 rounded-lg bg-white/10 backdrop-blur-xl text-foreground placeholder-white/60 focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
            />
          </div>

          <div className="flex items-center gap-2">
            <Button 
              variant="outline"
              onClick={async () => {
                setIsLoading(true);
                try {
                  // Simulate AI analysis
                  await new Promise(resolve => setTimeout(resolve, 2000));
                  toast.success('AI analyse voltooid! Gevonden: 4 project risico\'s en 6 optimalisaties', { duration: 3000 });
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
                const newProject = {
                  id: `proj-${Date.now()}`,
                  name: 'AI Gegenereerd Project',
                  customer: 'Nieuwe Klant',
                  status: 'planning' as const,
                  startDate: new Date().toISOString().split('T')[0],
                  endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                  budget: 5000,
                  progress: 0,
                  aiInsights: {
                    riskScore: 0.3,
                    predictedCompletion: new Date(Date.now() + 85 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                    recommendedActions: ['Start met planning', 'Team samenstellen', 'Budget vaststellen'],
                    confidence: 0.85
                  },
                  team: ['AI Assistant'],
                  priority: 'medium' as const,
                  tags: ['nieuw', 'ai']
                };
                setProjects((prev: Project[]) => [newProject, ...prev]);
                toast.success('Nieuw project aangemaakt!');
              }}
              className="bg-orange-600 hover:bg-orange-700 text-white"
            >
              <Plus className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">AI Nieuw Project</span>
              <span className="sm:hidden">Nieuw</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <DashboardCard
          title="Totaal Projecten"
          value={stats.total}
          growth="20%"
          icon={<FolderOpen className="h-5 w-5" />}
          description="Alle projecten dit jaar"
        />
        <DashboardCard
          title="Actief"
          value={stats.active}
          growth="15%"
          icon={<Clock className="h-5 w-5" />}
          description="Momenteel lopend"
        />
        <DashboardCard
          title="Voltooid"
          value={stats.completed}
          growth="25%"
          icon={<CheckCircle className="h-5 w-5" />}
          description="Succesvol afgerond"
        />
        <DashboardCard
          title="AI Inzichten"
          value={`${stats.aiInsights}%`}
          growth="8%"
          icon={<Brain className="h-5 w-5" />}
          description="AI analyse kwaliteit"
        />
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overzicht</TabsTrigger>
          <TabsTrigger value="projects">Projecten</TabsTrigger>
          <TabsTrigger value="insights">AI Inzichten</TabsTrigger>
          <TabsTrigger value="actions">Acties</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="bg-muted/50 backdrop-blur-xl rounded-2xl p-6 border border-border/50 shadow-xl hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-foreground">
                Recente Projecten
              </h2>
              <Button 
                onClick={() => {
                  const newProject = {
                    id: `proj-${Date.now()}`,
                    name: 'AI Gegenereerd Project',
                    customer: 'Nieuwe Klant',
                    status: 'planning' as const,
                    startDate: new Date().toISOString().split('T')[0],
                    endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                    budget: 5000,
                    progress: 0,
                    aiInsights: {
                      riskScore: 0.3,
                      predictedCompletion: new Date(Date.now() + 85 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                      recommendedActions: ['Start met planning', 'Team samenstellen', 'Budget vaststellen'],
                      confidence: 0.85
                    },
                    team: ['AI Assistant'],
                    priority: 'medium' as const,
                    tags: ['nieuw', 'ai']
                  };
                  setProjects((prev: Project[]) => [newProject, ...prev]);
                  toast.success('Nieuw project aangemaakt!');
                }}
                className="bg-orange-600 hover:bg-orange-700 text-white"
              >
                <Plus className="h-4 w-4 mr-2" />
                AI Nieuw Project
              </Button>
            </div>
            
            <div className="space-y-3">
              {mockProjects.slice(0, 3).map((project) => (
                <div key={project.id} className="flex items-center justify-between p-3 rounded-xl transition-colors bg-accent/30 hover:bg-accent/50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-chart-2 rounded-lg flex items-center justify-center relative">
                      <FolderOpen className="h-5 w-5 text-foreground" />
                      {project.aiInsights && (
                        <div className="absolute -top-1 -right-1 w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                          <Brain className="h-2 w-2 text-white" />
                        </div>
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-foreground font-medium">{project.name}</h3>
                        <Badge className={`text-xs ${getStatusColor(project.status)}`}>
                          {project.status}
                        </Badge>
                        <Badge className={`text-xs ${getPriorityColor(project.priority)}`}>
                          {project.priority}
                        </Badge>
                        {project.aiInsights && (
                          <Badge variant="secondary" className="bg-blue-100 text-blue-800 text-xs">
                            AI {(project.aiInsights.confidence * 100).toFixed(0)}%
                          </Badge>
                        )}
                      </div>
                      <p className="text-foreground/60 text-sm">{project.customer}</p>
                      <div className="flex items-center gap-4 mt-1">
                        <span className="text-foreground/50 text-xs">
                          Voortgang: {project.progress}%
                        </span>
                        <span className="text-foreground/50 text-xs">
                          Budget: {formatCurrency(project.budget)}
                        </span>
                        {project.aiInsights && (
                          <span className={`text-xs ${getRiskColor(project.aiInsights.riskScore)}`}>
                            Risico: {(project.aiInsights.riskScore * 100).toFixed(0)}%
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-foreground text-sm font-medium">
                      {new Date(project.endDate).toLocaleDateString('nl-NL')}
                    </p>
                    <div className="w-full bg-white/20 rounded-full h-2 mt-1">
                      <div 
                        className="bg-orange-500 h-2 rounded-full" 
                        style={{ width: `${project.progress}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="projects">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FolderOpen className="h-5 w-5" />
                  Alle Projecten
                </CardTitle>
                <CardDescription>
                  Beheer je projecten met AI ondersteuning
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockProjects.map((project) => (
                    <div key={project.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-chart-2 rounded-lg flex items-center justify-center relative">
                          <FolderOpen className="h-6 w-6 text-white" />
                          {project.aiInsights && (
                            <div className="absolute -top-1 -right-1 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                              <Brain className="h-3 w-3 text-white" />
                            </div>
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-medium">{project.name}</h3>
                            <Badge className={`text-xs ${getStatusColor(project.status)}`}>
                              {project.status}
                            </Badge>
                            <Badge className={`text-xs ${getPriorityColor(project.priority)}`}>
                              {project.priority}
                            </Badge>
                            {project.aiInsights && (
                              <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                                AI {(project.aiInsights.confidence * 100).toFixed(0)}%
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">{project.customer}</p>
                          <div className="flex items-center gap-4 mt-1">
                            <span className="text-sm text-muted-foreground">
                              Voortgang: {project.progress}%
                            </span>
                            <span className="text-sm text-muted-foreground">
                              Budget: {formatCurrency(project.budget)}
                            </span>
                            <span className="text-sm text-muted-foreground">
                              Einddatum: {new Date(project.endDate).toLocaleDateString('nl-NL')}
                            </span>
                          </div>
                          {project.aiInsights && (
                            <div className="flex items-center gap-4 mt-1">
                              <span className={`text-xs ${getRiskColor(project.aiInsights.riskScore)}`}>
                                Risico: {(project.aiInsights.riskScore * 100).toFixed(0)}%
                              </span>
                              <span className="text-xs text-muted-foreground">
                                Voorspeld: {new Date(project.aiInsights.predictedCompletion).toLocaleDateString('nl-NL')}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => console.log(`View project ${project.id}`)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleAIGenerateInsights(project.id)}
                        >
                          <RefreshCw className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleAIOptimizeProject(project.id)}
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
                  AI Project Inzichten
                </CardTitle>
                <CardDescription>
                  AI-gegenereerde inzichten over je projecten
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockProjects.filter(p => p.aiInsights).map((project) => (
                    <div key={project.id} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-medium">{project.name}</h3>
                        <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                          AI {(project.aiInsights!.confidence * 100).toFixed(0)}% vertrouwen
                        </Badge>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">Risico Score</p>
                          <p className={`text-2xl font-bold ${getRiskColor(project.aiInsights!.riskScore)}`}>
                            {(project.aiInsights!.riskScore * 100).toFixed(0)}%
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">Voorspelde Oplevering</p>
                          <p className="text-lg font-semibold">
                            {new Date(project.aiInsights!.predictedCompletion).toLocaleDateString('nl-NL')}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">Aanbevolen Acties</p>
                          <p className="text-sm">{project.aiInsights!.recommendedActions.length} acties</p>
                        </div>
                      </div>
                      <div className="mt-3">
                        <p className="text-sm font-medium text-muted-foreground mb-2">Aanbevolen Acties:</p>
                        <ul className="text-sm space-y-1">
                          {project.aiInsights!.recommendedActions.map((action, index) => (
                            <li key={index} className="flex items-center gap-2">
                              <CheckCircle className="h-3 w-3 text-green-600" />
                              {action}
                            </li>
                          ))}
                        </ul>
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
                  <Zap className="h-5 w-5" />
                  AI Voorgestelde Acties
                </CardTitle>
                <CardDescription>
                  Acties gebaseerd op AI analyse van je projecten
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockProjects.filter(p => p.aiInsights?.recommendedActions).map((project) => (
                    <div key={project.id} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-medium">{project.name}</h3>
                        <Badge variant="secondary" className="bg-green-100 text-green-800">
                          <Zap className="h-3 w-3 mr-1" />
                          AI Aanbeveling
                        </Badge>
                      </div>
                      <div className="space-y-2">
                        {project.aiInsights!.recommendedActions.map((action, index) => (
                          <div key={index} className="flex items-center justify-between p-2 bg-muted/50 rounded">
                            <p className="text-sm">{action}</p>
                            <Button size="sm" variant="outline">
                              <CheckCircle className="h-4 w-4 mr-1" />
                              Uitvoeren
                            </Button>
                          </div>
                        ))}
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