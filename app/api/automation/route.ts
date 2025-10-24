// app/api/automation/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { automationEngine } from '@/lib/automation/automation-engine';
import { logger } from '@/utils/helpers/logger';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action') || 'status';

    switch (action) {
      case 'status':
        return NextResponse.json({
          success: true,
          data: {
            isRunning: true, // automationEngine.isRunning
            rulesCount: automationEngine.getRules().length,
            activeRulesCount: automationEngine.getRules().filter(r => r.enabled).length,
            executionsCount: automationEngine.getExecutions().length
          }
        });

      case 'rules':
        return NextResponse.json({
          success: true,
          data: automationEngine.getRules()
        });

      case 'executions':
        const limit = parseInt(searchParams.get('limit') || '50');
        const executions = automationEngine.getExecutions().slice(0, limit);
        return NextResponse.json({
          success: true,
          data: executions
        });

      default:
        return NextResponse.json(
          { error: 'Invalid action. Supported actions: status, rules, executions' },
          { status: 400 }
        );
    }

  } catch (error) {
    logger.error('Automation API error', 'automation-api', error);

    return NextResponse.json(
      {
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, ...params } = body;

    switch (action) {
      case 'execute_rule':
        const { ruleId, triggerData } = params;
        
        if (!ruleId) {
          return NextResponse.json(
            { error: 'Missing required field: ruleId' },
            { status: 400 }
          );
        }

        const execution = await automationEngine.executeRule(ruleId, triggerData || {});
        return NextResponse.json({
          success: true,
          data: execution
        });

      case 'toggle_rule':
        const { ruleId: toggleRuleId, enabled } = params;
        
        if (toggleRuleId === undefined || enabled === undefined) {
          return NextResponse.json(
            { error: 'Missing required fields: ruleId, enabled' },
            { status: 400 }
          );
        }

        const rule = automationEngine.getRule(toggleRuleId);
        if (!rule) {
          return NextResponse.json(
            { error: 'Rule not found' },
            { status: 404 }
          );
        }

        rule.enabled = enabled;
        automationEngine.addRule(rule); // Update the rule

        return NextResponse.json({
          success: true,
          data: { ruleId: toggleRuleId, enabled }
        });

      case 'create_rule':
        const newRule = params;
        
        if (!newRule.name || !newRule.trigger || !newRule.actions) {
          return NextResponse.json(
            { error: 'Missing required fields: name, trigger, actions' },
            { status: 400 }
          );
        }

        const ruleToCreate = {
          id: `rule-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          ...newRule,
          enabled: true,
          createdAt: new Date().toISOString(),
          executionCount: 0
        };

        automationEngine.addRule(ruleToCreate);

        return NextResponse.json({
          success: true,
          data: ruleToCreate
        });

      case 'delete_rule':
        const { ruleId: deleteRuleId } = params;
        
        if (!deleteRuleId) {
          return NextResponse.json(
            { error: 'Missing required field: ruleId' },
            { status: 400 }
          );
        }

        const deleted = automationEngine.removeRule(deleteRuleId);
        if (!deleted) {
          return NextResponse.json(
            { error: 'Rule not found' },
            { status: 404 }
          );
        }

        return NextResponse.json({
          success: true,
          data: { ruleId: deleteRuleId, deleted: true }
        });

      case 'start_engine':
        automationEngine.start();
        return NextResponse.json({
          success: true,
          data: { status: 'started' }
        });

      case 'stop_engine':
        automationEngine.stop();
        return NextResponse.json({
          success: true,
          data: { status: 'stopped' }
        });

      case 'trigger_webhook':
        const { webhookData, ruleId: webhookRuleId } = params;
        
        if (!webhookRuleId) {
          return NextResponse.json(
            { error: 'Missing required field: ruleId' },
            { status: 400 }
          );
        }

        // Execute rule with webhook data
        const webhookExecution = await automationEngine.executeRule(webhookRuleId, webhookData || {});
        return NextResponse.json({
          success: true,
          data: webhookExecution
        });

      default:
        return NextResponse.json(
          { error: 'Invalid action. Supported actions: execute_rule, toggle_rule, create_rule, delete_rule, start_engine, stop_engine, trigger_webhook' },
          { status: 400 }
        );
    }

  } catch (error) {
    logger.error('Automation API POST error', 'automation-api', error);

    return NextResponse.json(
      {
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
