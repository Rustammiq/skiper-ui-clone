'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  Brain,
  CheckCircle,
  Clock,
  Edit,
  FileText,
  Mail,
  MessageSquare,
  Pause,
  Play,
  Plus,
  Settings,
  Trash2,
  TrendingUp,
  Users,
  XCircle,
  Zap,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';

interface AutomationRule {
  id: string;
  name: string;
  description: string;
  trigger: {
    type: string;
    name: string;
  };
  actions: Array<{
    type: string;
    config: any;
  }>;
  enabled: boolean;
  createdAt: string;
  lastExecuted?: string;
  executionCount: number;
}

interface AutomationExecution {
  id: string;
  ruleId: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  startTime: string;
  endTime?: string;
  error?: string;
  results: Array<{
    actionId: string;
    status: 'success' | 'failed';
  }>;
}

export default function AutomationDashboard() {
  const [rules, setRules] = useState<AutomationRule[]>([]);
  const [executions, setExecutions] = useState<AutomationExecution[]>([]);
  const [isEngineRunning, setIsEngineRunning] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [showCreateRule, setShowCreateRule] = useState(false);

  useEffect(() => {
    loadAutomationData();
  }, []);

  const loadAutomationData = async() => {
    try {
      // Simulate loading automation data
      const mockRules: AutomationRule[] = [
        {
          id: 'lead-follow-up',
          name: 'Lead Follow-up Automatisering',
          description: 'Automatische follow-up voor nieuwe leads',
          trigger: { type: 'lead_created', name: 'Nieuwe Lead' },
          actions: [
            { type: 'send_email', config: { template: 'welcome-lead' } },
            { type: 'send_whatsapp', config: { template: 'lead-intro' } },
            { type: 'create_task', config: { title: 'Follow-up nieuwe lead' } },
          ],
          enabled: true,
          createdAt: '2024-01-15T10:00:00Z',
          lastExecuted: '2024-01-23T14:30:00Z',
          executionCount: 47,
        },
        {
          id: 'invoice-automation',
          name: 'Factuur Automatisering',
          description: 'Automatische factuur creatie en verzending',
          trigger: { type: 'payment_received', name: 'Betaling Ontvangen' },
          actions: [
            { type: 'create_invoice', config: { template: 'standard-invoice' } },
            { type: 'send_email', config: { template: 'payment-confirmation' } },
          ],
          enabled: true,
          createdAt: '2024-01-10T09:00:00Z',
          lastExecuted: '2024-01-23T16:45:00Z',
          executionCount: 23,
        },
        {
          id: 'email-response',
          name: 'Email Response Automatisering',
          description: 'Automatische email responses met AI',
          trigger: { type: 'email_received', name: 'Email Ontvangen' },
          actions: [
            { type: 'send_email', config: { useAI: true, template: 'ai-response' } },
          ],
          enabled: false,
          createdAt: '2024-01-20T11:00:00Z',
          lastExecuted: '2024-01-22T10:15:00Z',
          executionCount: 156,
        },
        {
          id: 'whatsapp-automation',
          name: 'WhatsApp Automatisering',
          description: 'Automatische WhatsApp responses',
          trigger: { type: 'webhook', name: 'WhatsApp Bericht Ontvangen' },
          actions: [
            { type: 'send_whatsapp', config: { useAI: true, template: 'whatsapp-auto-response' } },
          ],
          enabled: true,
          createdAt: '2024-01-18T15:30:00Z',
          lastExecuted: '2024-01-23T17:20:00Z',
          executionCount: 89,
        },
      ];

      const mockExecutions: AutomationExecution[] = [
        {
          id: 'exec-1',
          ruleId: 'lead-follow-up',
          status: 'completed',
          startTime: '2024-01-23T14:30:00Z',
          endTime: '2024-01-23T14:30:15Z',
          results: [
            { actionId: 'welcome-email', status: 'success' },
            { actionId: 'whatsapp-intro', status: 'success' },
            { actionId: 'create-followup-task', status: 'success' },
          ],
        },
        {
          id: 'exec-2',
          ruleId: 'invoice-automation',
          status: 'completed',
          startTime: '2024-01-23T16:45:00Z',
          endTime: '2024-01-23T16:45:08Z',
          results: [
            { actionId: 'create-invoice', status: 'success' },
            { actionId: 'payment-confirmation', status: 'success' },
          ],
        },
        {
          id: 'exec-3',
          ruleId: 'whatsapp-automation',
          status: 'failed',
          startTime: '2024-01-23T17:20:00Z',
          endTime: '2024-01-23T17:20:05Z',
          error: 'WhatsApp API rate limit exceeded',
          results: [
            { actionId: 'whatsapp-ai-response', status: 'failed' },
          ],
        },
      ];

      setRules(mockRules);
      setExecutions(mockExecutions);
    } catch (error) {
      console.error('Failed to load automation data:', error);
      toast.error('Fout bij het laden van automatisering data');
    }
  };

  const toggleRule = async(ruleId: string) => {
    try {
      setRules(prev => prev.map(rule => rule.id === ruleId ? { ...rule, enabled: !rule.enabled } : rule,
      ));
      toast.success('Regel status bijgewerkt');
    } catch (error) {
      toast.error('Fout bij het bijwerken van regel');
    }
  };

  const deleteRule = async(ruleId: string) => {
    try {
      setRules(prev => prev.filter(rule => rule.id !== ruleId));
      toast.success('Regel verwijderd');
    } catch (error) {
      toast.error('Fout bij het verwijderen van regel');
    }
  };

  const executeRule = async(ruleId: string) => {
    try {
      // Use demo trigger endpoint for testing
      const response = await fetch('/api/demo/trigger-automation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          triggerType: ruleId === 'lead-follow-up' ? 'lead' :
            ruleId === 'invoice-automation' ? 'payment' :
              ruleId === 'email-response' ? 'email' :
                ruleId === 'whatsapp-automation' ? 'whatsapp' : 'lead',
          customerData: {
            name: 'Demo User',
            email: 'demo@example.com',
            company: 'Demo Company',
          },
        }),
      });

      const data = await response.json();
      if (data.success) {
        toast.success(`Demo ${data.data.message.toLowerCase()}`);
        loadAutomationData(); // Refresh data
      } else {
        toast.error('Fout bij het uitvoeren van regel');
      }
    } catch (error) {
      toast.error('Fout bij het uitvoeren van regel');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-500';
      case 'running': return 'bg-blue-500';
      case 'failed': return 'bg-red-500';
      case 'pending': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed': return 'Voltooid';
      case 'running': return 'Bezig';
      case 'failed': return 'Gefaald';
      case 'pending': return 'Wachtend';
      default: return 'Onbekend';
    }
  };

  const getTriggerIcon = (type: string) => {
    switch (type) {
      case 'lead_created': return <Users className="h-4 w-4" />;
      case 'email_received': return <Mail className="h-4 w-4" />;
      case 'payment_received': return <TrendingUp className="h-4 w-4" />;
      case 'webhook': return <Zap className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  const getActionIcon = (type: string) => {
    switch (type) {
      case 'send_email': return <Mail className="h-4 w-4" />;
      case 'send_whatsapp': return <MessageSquare className="h-4 w-4" />;
      case 'create_task': return <CheckCircle className="h-4 w-4" />;
      case 'create_invoice': return <FileText className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  const totalExecutions = executions.length;
  const successfulExecutions = executions.filter(e => e.status === 'completed').length;
  const failedExecutions = executions.filter(e => e.status === 'failed').length;
  const successRate = totalExecutions > 0 ? (successfulExecutions / totalExecutions) * 100 : 0;

  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Zap className="h-8 w-8" />
              Automatisering Dashboard
            </h1>
            <p className="text-muted-foreground mt-2">
              Beheer en monitor alle geautomatiseerde processen
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${isEngineRunning ? 'bg-green-500' : 'bg-red-500'}`} />
              <span className="text-sm text-muted-foreground">
                {isEngineRunning ? 'Engine Actief' : 'Engine Gestopt'}
              </span>
            </div>
            <Button
              onClick={() => setIsEngineRunning(!isEngineRunning)}
              variant={isEngineRunning ? 'destructive' : 'default'}
              size="sm"
            >
              {isEngineRunning ? <Pause className="h-4 w-4 mr-2" /> : <Play className="h-4 w-4 mr-2" />}
              {isEngineRunning ? 'Stoppen' : 'Starten'}
            </Button>
            <Button onClick={() => setShowCreateRule(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Nieuwe Regel
            </Button>
          </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overzicht</TabsTrigger>
          <TabsTrigger value="rules">Regels</TabsTrigger>
          <TabsTrigger value="executions">Uitvoeringen</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Actieve Regels</CardTitle>
                <Zap className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{rules.filter(r => r.enabled).length}</div>
                <p className="text-xs text-muted-foreground">
                  van {rules.length} totaal
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Uitvoeringen Vandaag</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalExecutions}</div>
                <p className="text-xs text-muted-foreground">
                  {successfulExecutions} succesvol
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Succes Rate</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{successRate.toFixed(1)}%</div>
                <Progress value={successRate} className="mt-2" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Gefaalde Uitvoeringen</CardTitle>
                <XCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">{failedExecutions}</div>
                <p className="text-xs text-muted-foreground">
                  {totalExecutions > 0 ? ((failedExecutions / totalExecutions) * 100).toFixed(1) : 0}% van totaal
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Recent Executions */}
          <Card>
            <CardHeader>
              <CardTitle>Recente Uitvoeringen</CardTitle>
              <CardDescription>
                Laatste automatisering uitvoeringen
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {executions.slice(0, 5).map((execution) => {
                  const rule = rules.find(r => r.id === execution.ruleId);
                  return (
                    <div key={execution.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${getStatusColor(execution.status)}`} />
                        <div>
                          <p className="font-medium">{rule?.name || 'Onbekende Regel'}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(execution.startTime).toLocaleString('nl-NL')}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={execution.status === 'completed' ? 'default' : 'destructive'}>
                          {getStatusText(execution.status)}
                        </Badge>
                        {execution.error && (
                          <span className="text-sm text-red-600">{execution.error}</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rules" className="space-y-6">
          <div className="grid gap-4">
            {rules.map((rule) => (
              <Card key={rule.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {getTriggerIcon(rule.trigger.type)}
                      <div>
                        <CardTitle className="text-lg">{rule.name}</CardTitle>
                        <CardDescription>{rule.description}</CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={rule.enabled}
                        onCheckedChange={() => toggleRule(rule.id)}
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => executeRule(rule.id)}
                        disabled={!rule.enabled}
                      >
                        <Play className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => deleteRule(rule.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label className="text-sm font-medium">Trigger</Label>
                      <p className="text-sm text-muted-foreground">{rule.trigger.name}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Acties</Label>
                      <div className="flex gap-1 mt-1">
                        {rule.actions.map((action, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {getActionIcon(action.type)}
                            <span className="ml-1">{action.type.replace('_', ' ')}</span>
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Statistieken</Label>
                      <p className="text-sm text-muted-foreground">
                        {rule.executionCount} uitvoeringen
                        {rule.lastExecuted && (
                          <span className="block">
                            Laatste: {new Date(rule.lastExecuted).toLocaleDateString('nl-NL')}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="executions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Alle Uitvoeringen</CardTitle>
              <CardDescription>
                Volledige geschiedenis van automatisering uitvoeringen
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {executions.map((execution) => {
                  const rule = rules.find(r => r.id === execution.ruleId);
                  return (
                    <div key={execution.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className={`w-3 h-3 rounded-full ${getStatusColor(execution.status)}`} />
                          <div>
                            <p className="font-medium">{rule?.name || 'Onbekende Regel'}</p>
                            <p className="text-sm text-muted-foreground">
                              {execution.id} • {new Date(execution.startTime).toLocaleString('nl-NL')}
                            </p>
                          </div>
                        </div>
                        <Badge variant={execution.status === 'completed' ? 'default' : 'destructive'}>
                          {getStatusText(execution.status)}
                        </Badge>
                      </div>

                      {execution.error && (
                        <Alert className="mb-3">
                          <XCircle className="h-4 w-4" />
                          <AlertDescription>{execution.error}</AlertDescription>
                        </Alert>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label className="text-sm font-medium">Actie Resultaten</Label>
                          <div className="space-y-1 mt-1">
                            {execution.results.map((result, index) => (
                              <div key={index} className="flex items-center gap-2 text-sm">
                                {result.status === 'success' ? (
                                  <CheckCircle className="h-4 w-4 text-green-600" />
                                ) : (
                                  <XCircle className="h-4 w-4 text-red-600" />
                                )}
                                <span>{result.actionId}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div>
                          <Label className="text-sm font-medium">Tijdsduur</Label>
                          <p className="text-sm text-muted-foreground mt-1">
                            {execution.endTime ?
                              `${Math.round((new Date(execution.endTime).getTime() - new Date(execution.startTime).getTime()) / 1000)}s` :
                              'Bezig...'
                            }
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Regel Performance</CardTitle>
                <CardDescription>
                  Uitvoeringen per regel
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {rules.map((rule) => {
                    const ruleExecutions = executions.filter(e => e.ruleId === rule.id);
                    const successful = ruleExecutions.filter(e => e.status === 'completed').length;
                    const total = ruleExecutions.length;
                    const rate = total > 0 ? (successful / total) * 100 : 0;

                    return (
                      <div key={rule.id} className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>{rule.name}</span>
                          <span>{rate.toFixed(1)}%</span>
                        </div>
                        <Progress value={rate} />
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Actie Types</CardTitle>
                <CardDescription>
                  Meest gebruikte actie types
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {['send_email', 'send_whatsapp', 'create_task', 'create_invoice'].map((actionType) => {
                    const count = rules.reduce((acc, rule) => acc + rule.actions.filter(action => action.type === actionType).length, 0,
                    );
                    return (
                      <div key={actionType} className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          {getActionIcon(actionType)}
                          <span className="text-sm">{actionType.replace('_', ' ')}</span>
                        </div>
                        <Badge variant="secondary">{count}</Badge>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
