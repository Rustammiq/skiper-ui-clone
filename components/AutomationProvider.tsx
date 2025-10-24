// components/AutomationProvider.tsx - Provider voor automatisering

'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { automationEngine } from '@/lib/automation/automation-engine';
import { logger } from '@/utils/helpers/logger';

interface AutomationContextType {
  isEngineRunning: boolean
  rules: any[]
  executions: any[]
  startEngine: () => void
  stopEngine: () => void
  refreshData: () => void
}

const AutomationContext = createContext<AutomationContextType | undefined>(undefined);

export function AutomationProvider({ children }: { children: React.ReactNode }) {
  const [isEngineRunning, setIsEngineRunning] = useState(false);
  const [rules, setRules] = useState<any[]>([]);
  const [executions, setExecutions] = useState<any[]>([]);

  useEffect(() => {
    // Start the automation engine when the app loads
    automationEngine.start();
    setIsEngineRunning(true);

    // Load initial data
    refreshData();

    // Set up periodic data refresh
    const interval = setInterval(refreshData, 30000); // Refresh every 30 seconds

    return () => {
      clearInterval(interval);
      automationEngine.stop();
      setIsEngineRunning(false);
    };
  }, []);

  const refreshData = () => {
    try {
      setRules(automationEngine.getRules());
      setExecutions(automationEngine.getExecutions());
    } catch (error) {
      logger.error('Failed to refresh automation data', 'automation-provider', error);
    }
  };

  const startEngine = () => {
    automationEngine.start();
    setIsEngineRunning(true);
    logger.info('Automation engine started', 'automation-provider');
  };

  const stopEngine = () => {
    automationEngine.stop();
    setIsEngineRunning(false);
    logger.info('Automation engine stopped', 'automation-provider');
  };

  return (
    <AutomationContext.Provider value={{
      isEngineRunning,
      rules,
      executions,
      startEngine,
      stopEngine,
      refreshData,
    }}>
      {children}
    </AutomationContext.Provider>
  );
}

export function useAutomation() {
  const context = useContext(AutomationContext);
  if (context === undefined) {
    throw new Error('useAutomation must be used within an AutomationProvider');
  }
  return context;
}
