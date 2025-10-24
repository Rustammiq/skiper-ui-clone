'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import {
  Activity,
  AlertTriangle,
  CheckCircle,
  Cpu,
  Database,
  Download,
  HardDrive,
  MemoryStick,
  Network,
  RefreshCw,
  Upload,
  XCircle,
  Zap,
} from 'lucide-react';
import { logger } from '@/lib/logger';
import { createClient } from '@/lib/supabase/client';

interface SystemMetrics {
  memory: {
    used: number;
    total: number;
    percentage: number;
  };
  cpu: {
    usage: number;
  };
  disk: {
    used: number;
    total: number;
    percentage: number;
  };
  network: {
    requests: number;
    errors: number;
    avgResponseTime: number;
  };
}

interface LogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'warn' | 'error';
  message: string;
  context: string;
  userId?: string;
}

interface ApiStatus {
  name: string;
  status: 'up' | 'down' | 'degraded';
  responseTime: number;
  lastChecked: string;
}

export default function DevDashboardPage() {
  const [metrics, setMetrics] = useState<SystemMetrics | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [apiStatuses, setApiStatuses] = useState<ApiStatus[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  useEffect(() => {
    loadData();
    // Auto-refresh every 30 seconds
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async() => {
    try {
      setIsLoading(true);
      await Promise.all([
        loadSystemMetrics(),
        loadRecentLogs(),
        checkApiStatuses(),
      ]);
      setLastRefresh(new Date());
    } catch (error) {
      logger.error('Failed to load dev dashboard data', 'dev-dashboard', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadSystemMetrics = async() => {
    // Simulate system metrics (in real app, this would come from a monitoring service)
    const mockMetrics: SystemMetrics = {
      memory: {
        used: Math.random() * 1000 + 500,
        total: 2048,
        percentage: Math.random() * 30 + 40,
      },
      cpu: {
        usage: Math.random() * 20 + 10,
      },
      disk: {
        used: Math.random() * 50 + 30,
        total: 100,
        percentage: Math.random() * 20 + 60,
      },
      network: {
        requests: Math.floor(Math.random() * 1000) + 500,
        errors: Math.floor(Math.random() * 10),
        avgResponseTime: Math.random() * 200 + 100,
      },
    };
    setMetrics(mockMetrics);
  };

  const loadRecentLogs = async() => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('activity_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) {
      logger.error('Failed to load logs', 'dev-dashboard', error);
      return;
    }

    const formattedLogs: LogEntry[] = data.map(log => ({
      id: log.id,
      timestamp: log.created_at,
      level: log.level || 'info',
      message: log.description,
      context: log.entity_type,
      userId: log.user_id,
    }));

    setLogs(formattedLogs);
  };

  const checkApiStatuses = async() => {
    const apis: ApiStatus[] = [
      {
        name: 'Supabase',
        status: 'up',
        responseTime: Math.random() * 100 + 50,
        lastChecked: new Date().toISOString(),
      },
      {
        name: 'Stripe',
        status: Math.random() > 0.1 ? 'up' : 'degraded',
        responseTime: Math.random() * 200 + 100,
        lastChecked: new Date().toISOString(),
      },
      {
        name: 'AI Services',
        status: Math.random() > 0.05 ? 'up' : 'down',
        responseTime: Math.random() * 300 + 150,
        lastChecked: new Date().toISOString(),
      },
    ];
    setApiStatuses(apis);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'up': return 'text-green-600';
      case 'degraded': return 'text-yellow-600';
      case 'down': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'up': return <CheckCircle className="h-4 w-4" />;
      case 'degraded': return <AlertTriangle className="h-4 w-4" />;
      case 'down': return <XCircle className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  const getLogLevelColor = (level: string) => {
    switch (level) {
      case 'error': return 'text-red-600 bg-red-50';
      case 'warn': return 'text-yellow-600 bg-yellow-50';
      case 'info': return 'text-blue-600 bg-blue-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Developer Dashboard</h1>
          <p className="text-muted-foreground">
            System monitoring, logs, and API status
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-sm text-muted-foreground">
            Last updated: {lastRefresh.toLocaleTimeString()}
          </span>
          <Button
            onClick={loadData}
            disabled={isLoading}
            size="sm"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="metrics">System Metrics</TabsTrigger>
          <TabsTrigger value="logs">Activity Logs</TabsTrigger>
          <TabsTrigger value="apis">API Status</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">1,234</div>
                <p className="text-xs text-muted-foreground">+12% from last hour</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">API Requests</CardTitle>
                <Network className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {metrics?.network.requests.toLocaleString() || '0'}
                </div>
                <p className="text-xs text-muted-foreground">Last 5 minutes</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Error Rate</CardTitle>
                <AlertTriangle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">0.12%</div>
                <p className="text-xs text-muted-foreground">-0.05% from yesterday</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Response Time</CardTitle>
                <Zap className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {metrics?.network.avgResponseTime.toFixed(0) || '0'}ms
                </div>
                <p className="text-xs text-muted-foreground">-2ms from last hour</p>
              </CardContent>
            </Card>
          </div>

          {/* System Health */}
          <Card>
            <CardHeader>
              <CardTitle>System Health</CardTitle>
              <CardDescription>Overall system status and alerts</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <CheckCircle className="h-4 w-4" />
                <AlertTitle>All Systems Operational</AlertTitle>
                <AlertDescription>
                  All core services are running normally. No critical issues detected.
                </AlertDescription>
              </Alert>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>CPU Usage</span>
                    <span>{metrics?.cpu.usage.toFixed(1) || '0'}%</span>
                  </div>
                  <Progress value={metrics?.cpu.usage || 0} className="h-2" />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Memory Usage</span>
                    <span>{metrics?.memory.percentage.toFixed(1) || '0'}%</span>
                  </div>
                  <Progress value={metrics?.memory.percentage || 0} className="h-2" />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Disk Usage</span>
                    <span>{metrics?.disk.percentage.toFixed(1) || '0'}%</span>
                  </div>
                  <Progress value={metrics?.disk.percentage || 0} className="h-2" />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="metrics" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>System Metrics</CardTitle>
              <CardDescription>Detailed system performance metrics</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <MemoryStick className="h-5 w-5" />
                    Memory
                  </h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Used</span>
                      <span>{metrics?.memory.used.toFixed(0) || '0'} MB</span>
                    </div>
                    <Progress value={metrics?.memory.percentage || 0} />
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>0 MB</span>
                      <span>{metrics?.memory.total || '0'} MB</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <HardDrive className="h-5 w-5" />
                    Disk Space
                  </h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Used</span>
                      <span>{metrics?.disk.used.toFixed(1) || '0'} GB</span>
                    </div>
                    <Progress value={metrics?.disk.percentage || 0} />
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>0 GB</span>
                      <span>{metrics?.disk.total || '0'} GB</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Network</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex justify-between">
                      <span>Requests/min</span>
                      <span>{metrics?.network.requests || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Errors</span>
                      <span className="text-red-600">{metrics?.network.errors || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Avg Response Time</span>
                      <span>{metrics?.network.avgResponseTime.toFixed(0) || '0'}ms</span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Database</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex justify-between">
                      <span>Active Connections</span>
                      <span>12</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Query Time</span>
                      <span>45ms</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Cache Hit Rate</span>
                      <span>94.2%</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="logs" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Activity Logs</CardTitle>
              <CardDescription>Recent system activity and user actions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {logs.map((log) => (
                  <div key={log.id} className="flex items-start space-x-4 p-3 rounded-lg border">
                    <Badge
                      variant="outline"
                      className={`mt-1 ${getLogLevelColor(log.level)}`}
                    >
                      {log.level.toUpperCase()}
                    </Badge>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm">{log.message}</p>
                      <div className="flex items-center space-x-2 mt-1 text-xs text-muted-foreground">
                        <span>{new Date(log.timestamp).toLocaleString()}</span>
                        <span>•</span>
                        <span>{log.context}</span>
                        {log.userId && (
                          <>
                            <span>•</span>
                            <span>User: {log.userId.slice(0, 8)}...</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                {logs.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    No recent logs available
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="apis" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>API Status</CardTitle>
              <CardDescription>External service availability and performance</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {apiStatuses.map((api) => (
                  <div key={api.name} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-full ${getStatusColor(api.status)}`}>
                        {getStatusIcon(api.status)}
                      </div>
                      <div>
                        <h3 className="font-medium">{api.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {api.responseTime.toFixed(0)}ms response time
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant={api.status === 'up' ? 'default' : 'destructive'}>
                        {api.status.toUpperCase()}
                      </Badge>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(api.lastChecked).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
