// lib/automation/automation-engine.ts - Centrale automatisering engine

import { logger } from '../../utils/helpers/logger';

export interface AutomationTrigger {
  id: string;
  name: string;
  type: 'email_received' | 'form_submitted' | 'invoice_created' | 'payment_received' | 'lead_created' | 'schedule' | 'webhook';
  conditions: AutomationCondition[];
  enabled: boolean;
}

export interface AutomationCondition {
  field: string;
  operator: 'equals' | 'contains' | 'greater_than' | 'less_than' | 'is_empty' | 'is_not_empty';
  value: string | number;
}

export interface AutomationAction {
  id: string;
  type: 'send_email' | 'send_whatsapp' | 'create_task' | 'update_lead_score' | 'create_invoice' | 'send_notification' | 'webhook_call';
  config: Record<string, any>;
  delay?: number; // in minutes
}

export interface AutomationRule {
  id: string;
  name: string;
  description: string;
  trigger: AutomationTrigger;
  actions: AutomationAction[];
  enabled: boolean;
  createdAt: string;
  lastExecuted?: string;
  executionCount: number;
}

export interface AutomationExecution {
  id: string;
  ruleId: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  triggerData: Record<string, any>;
  startTime: string;
  endTime?: string;
  error?: string;
  results: AutomationActionResult[];
}

export interface AutomationActionResult {
  actionId: string;
  status: 'success' | 'failed';
  result?: any;
  error?: string;
}

class AutomationEngine {
  private rules: Map<string, AutomationRule> = new Map();
  private executions: Map<string, AutomationExecution> = new Map();
  private isRunning = false;

  constructor() {
    this.loadDefaultRules();
    logger.info('Automation Engine initialized', 'automation');
  }

  private loadDefaultRules() {
    // Lead follow-up automatisering
    this.addRule({
      id: 'lead-follow-up',
      name: 'Lead Follow-up Automatisering',
      description: 'Automatische follow-up voor nieuwe leads',
      trigger: {
        id: 'lead-created',
        name: 'Nieuwe Lead',
        type: 'lead_created',
        conditions: [],
        enabled: true
      },
      actions: [
        {
          id: 'welcome-email',
          type: 'send_email',
          config: {
            template: 'welcome-lead',
            subject: 'Welkom bij Skiper!',
            delay: 5 // 5 minuten na lead creatie
          },
          delay: 5
        },
        {
          id: 'whatsapp-intro',
          type: 'send_whatsapp',
          config: {
            template: 'lead-intro',
            message: 'Hallo! Welkom bij Skiper. We nemen binnen 24 uur contact met je op.'
          },
          delay: 30
        },
        {
          id: 'create-followup-task',
          type: 'create_task',
          config: {
            title: 'Follow-up nieuwe lead',
            description: 'Contact opnemen met nieuwe lead',
            priority: 'medium',
            dueDate: '+1 day'
          },
          delay: 1440 // 24 uur
        }
      ],
      enabled: true,
      createdAt: new Date().toISOString(),
      executionCount: 0
    });

    // Invoice automatisering
    this.addRule({
      id: 'invoice-automation',
      name: 'Factuur Automatisering',
      description: 'Automatische factuur creatie en verzending',
      trigger: {
        id: 'payment-received',
        name: 'Betaling Ontvangen',
        type: 'payment_received',
        conditions: [],
        enabled: true
      },
      actions: [
        {
          id: 'create-invoice',
          type: 'create_invoice',
          config: {
            template: 'standard-invoice',
            autoSend: true
          }
        },
        {
          id: 'payment-confirmation',
          type: 'send_email',
          config: {
            template: 'payment-confirmation',
            subject: 'Betaling ontvangen - Bedankt!'
          }
        }
      ],
      enabled: true,
      createdAt: new Date().toISOString(),
      executionCount: 0
    });

    // Email response automatisering
    this.addRule({
      id: 'email-response',
      name: 'Email Response Automatisering',
      description: 'Automatische email responses met AI',
      trigger: {
        id: 'email-received',
        name: 'Email Ontvangen',
        type: 'email_received',
        conditions: [
          {
            field: 'sender_domain',
            operator: 'is_not_empty',
            value: ''
          }
        ],
        enabled: true
      },
      actions: [
        {
          id: 'ai-response',
          type: 'send_email',
          config: {
            useAI: true,
            template: 'ai-response',
            maxDelay: 60 // Max 1 uur wachttijd
          },
          delay: 15
        }
      ],
      enabled: true,
      createdAt: new Date().toISOString(),
      executionCount: 0
    });

    // WhatsApp automatisering
    this.addRule({
      id: 'whatsapp-automation',
      name: 'WhatsApp Automatisering',
      description: 'Automatische WhatsApp responses',
      trigger: {
        id: 'whatsapp-received',
        name: 'WhatsApp Bericht Ontvangen',
        type: 'webhook',
        conditions: [],
        enabled: true
      },
      actions: [
        {
          id: 'whatsapp-ai-response',
          type: 'send_whatsapp',
          config: {
            useAI: true,
            template: 'whatsapp-auto-response',
            maxDelay: 5
          },
          delay: 2
        }
      ],
      enabled: true,
      createdAt: new Date().toISOString(),
      executionCount: 0
    });
  }

  addRule(rule: AutomationRule): void {
    this.rules.set(rule.id, rule);
    logger.info(`Automation rule added: ${rule.name}`, 'automation', { ruleId: rule.id });
  }

  removeRule(ruleId: string): boolean {
    const deleted = this.rules.delete(ruleId);
    if (deleted) {
      logger.info(`Automation rule removed: ${ruleId}`, 'automation');
    }
    return deleted;
  }

  getRules(): AutomationRule[] {
    return Array.from(this.rules.values());
  }

  getRule(ruleId: string): AutomationRule | undefined {
    return this.rules.get(ruleId);
  }

  async executeRule(ruleId: string, triggerData: Record<string, any>): Promise<AutomationExecution> {
    const rule = this.rules.get(ruleId);
    if (!rule || !rule.enabled) {
      throw new Error(`Rule ${ruleId} not found or disabled`);
    }

    const execution: AutomationExecution = {
      id: `exec-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      ruleId,
      status: 'pending',
      triggerData,
      startTime: new Date().toISOString(),
      results: []
    };

    this.executions.set(execution.id, execution);

    try {
      execution.status = 'running';
      
      // Check trigger conditions
      if (!this.evaluateConditions(rule.trigger.conditions, triggerData)) {
        execution.status = 'completed';
        execution.endTime = new Date().toISOString();
        logger.info(`Rule ${ruleId} conditions not met`, 'automation', { executionId: execution.id });
        return execution;
      }

      // Execute actions
      for (const action of rule.actions) {
        try {
          const result = await this.executeAction(action, triggerData);
          execution.results.push({
            actionId: action.id,
            status: 'success',
            result
          });
        } catch (error) {
          execution.results.push({
            actionId: action.id,
            status: 'failed',
            error: error instanceof Error ? error.message : 'Unknown error'
          });
          logger.error(`Action ${action.id} failed`, 'automation', error);
        }
      }

      execution.status = 'completed';
      execution.endTime = new Date().toISOString();
      
      // Update rule execution count
      rule.executionCount++;
      rule.lastExecuted = execution.endTime;

      logger.info(`Rule ${ruleId} executed successfully`, 'automation', { 
        executionId: execution.id,
        actionsExecuted: execution.results.length 
      });

    } catch (error) {
      execution.status = 'failed';
      execution.error = error instanceof Error ? error.message : 'Unknown error';
      execution.endTime = new Date().toISOString();
      logger.error(`Rule ${ruleId} execution failed`, 'automation', error);
    }

    return execution;
  }

  private evaluateConditions(conditions: AutomationCondition[], data: Record<string, any>): boolean {
    if (conditions.length === 0) return true;

    return conditions.every(condition => {
      const fieldValue = this.getFieldValue(data, condition.field);
      
      switch (condition.operator) {
        case 'equals':
          return fieldValue === condition.value;
        case 'contains':
          return String(fieldValue).includes(String(condition.value));
        case 'greater_than':
          return Number(fieldValue) > Number(condition.value);
        case 'less_than':
          return Number(fieldValue) < Number(condition.value);
        case 'is_empty':
          return !fieldValue || fieldValue === '';
        case 'is_not_empty':
          return fieldValue && fieldValue !== '';
        default:
          return false;
      }
    });
  }

  private getFieldValue(data: Record<string, any>, field: string): any {
    return field.split('.').reduce((obj, key) => obj?.[key], data);
  }

  private async executeAction(action: AutomationAction, triggerData: Record<string, any>): Promise<any> {
    // Simulate delay if specified
    if (action.delay) {
      await new Promise(resolve => setTimeout(resolve, action.delay * 60 * 1000));
    }

    switch (action.type) {
      case 'send_email':
        return await this.sendEmail(action.config, triggerData);
      case 'send_whatsapp':
        return await this.sendWhatsApp(action.config, triggerData);
      case 'create_task':
        return await this.createTask(action.config, triggerData);
      case 'update_lead_score':
        return await this.updateLeadScore(action.config, triggerData);
      case 'create_invoice':
        return await this.createInvoice(action.config, triggerData);
      case 'send_notification':
        return await this.sendNotification(action.config, triggerData);
      case 'webhook_call':
        return await this.callWebhook(action.config, triggerData);
      default:
        throw new Error(`Unknown action type: ${action.type}`);
    }
  }

  private async sendEmail(config: Record<string, any>, triggerData: Record<string, any>): Promise<any> {
    logger.info('Executing send_email action', 'automation', { config });
    
    // Simulate email sending
    const emailData = {
      to: triggerData.email || triggerData.customer?.email,
      subject: config.subject || 'Automatische Email',
      template: config.template,
      useAI: config.useAI || false,
      data: triggerData
    };

    // In a real implementation, this would call your email service
    return {
      messageId: `email-${Date.now()}`,
      status: 'sent',
      ...emailData
    };
  }

  private async sendWhatsApp(config: Record<string, any>, triggerData: Record<string, any>): Promise<any> {
    logger.info('Executing send_whatsapp action', 'automation', { config });
    
    const whatsappData = {
      to: triggerData.phone || triggerData.customer?.phone,
      message: config.message || 'Automatisch WhatsApp bericht',
      template: config.template,
      useAI: config.useAI || false,
      data: triggerData
    };

    // In a real implementation, this would call your WhatsApp service
    return {
      messageId: `whatsapp-${Date.now()}`,
      status: 'sent',
      ...whatsappData
    };
  }

  private async createTask(config: Record<string, any>, triggerData: Record<string, any>): Promise<any> {
    logger.info('Executing create_task action', 'automation', { config });
    
    const taskData = {
      title: config.title || 'Automatische Taak',
      description: config.description || '',
      priority: config.priority || 'medium',
      assignee: config.assignee || 'system',
      dueDate: config.dueDate,
      relatedTo: triggerData.customer?.id || triggerData.leadId
    };

    return {
      taskId: `task-${Date.now()}`,
      status: 'created',
      ...taskData
    };
  }

  private async updateLeadScore(config: Record<string, any>, triggerData: Record<string, any>): Promise<any> {
    logger.info('Executing update_lead_score action', 'automation', { config });
    
    const scoreChange = config.scoreChange || 0;
    const reason = config.reason || 'Automatische score update';

    return {
      leadId: triggerData.leadId || triggerData.customer?.id,
      oldScore: triggerData.currentScore || 0,
      newScore: (triggerData.currentScore || 0) + scoreChange,
      reason,
      timestamp: new Date().toISOString()
    };
  }

  private async createInvoice(config: Record<string, any>, triggerData: Record<string, any>): Promise<any> {
    logger.info('Executing create_invoice action', 'automation', { config });
    
    const invoiceData = {
      customerId: triggerData.customerId || triggerData.customer?.id,
      amount: triggerData.amount || config.amount,
      description: config.description || 'Automatische factuur',
      template: config.template,
      autoSend: config.autoSend || false
    };

    return {
      invoiceId: `inv-${Date.now()}`,
      status: 'created',
      ...invoiceData
    };
  }

  private async sendNotification(config: Record<string, any>, triggerData: Record<string, any>): Promise<any> {
    logger.info('Executing send_notification action', 'automation', { config });
    
    return {
      notificationId: `notif-${Date.now()}`,
      status: 'sent',
      type: config.type || 'info',
      message: config.message || 'Automatische notificatie',
      recipients: config.recipients || ['admin']
    };
  }

  private async callWebhook(config: Record<string, any>, triggerData: Record<string, any>): Promise<any> {
    logger.info('Executing webhook_call action', 'automation', { config });
    
    // In a real implementation, this would make an HTTP request
    return {
      webhookId: `webhook-${Date.now()}`,
      status: 'called',
      url: config.url,
      response: 'OK'
    };
  }

  getExecutions(): AutomationExecution[] {
    return Array.from(this.executions.values());
  }

  getExecution(executionId: string): AutomationExecution | undefined {
    return this.executions.get(executionId);
  }

  // Start the automation engine
  start(): void {
    if (this.isRunning) return;
    
    this.isRunning = true;
    logger.info('Automation Engine started', 'automation');
    
    // In a real implementation, this would set up listeners for various triggers
    // For now, we'll simulate periodic checks
    setInterval(() => {
      this.checkScheduledRules();
    }, 60000); // Check every minute
  }

  stop(): void {
    this.isRunning = false;
    logger.info('Automation Engine stopped', 'automation');
  }

  private async checkScheduledRules(): Promise<void> {
    const scheduledRules = this.getRules().filter(rule => 
      rule.enabled && rule.trigger.type === 'schedule'
    );

    for (const rule of scheduledRules) {
      // Check if it's time to execute this rule
      // This is a simplified implementation
      try {
        await this.executeRule(rule.id, { scheduled: true });
      } catch (error) {
        logger.error(`Scheduled rule ${rule.id} failed`, 'automation', error);
      }
    }
  }
}

// Export singleton instance
export const automationEngine = new AutomationEngine();
