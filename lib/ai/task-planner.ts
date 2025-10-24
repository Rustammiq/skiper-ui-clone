/**
 * AI Task Planner Agent
 * Automatically generates and manages UI/UX tasks in the backlog via GitHub Issues API
 */

import { Octokit } from '@octokit/rest';
import { logger } from '../logger';
import { aiRouter } from './model-router';

export interface Task {
  id: string;
  title: string;
  description: string;
  type: 'bug' | 'feature' | 'improvement' | 'refactor' | 'documentation';
  priority: 'low' | 'medium' | 'high' | 'critical';
  estimatedHours: number;
  labels: string[];
  assignee?: string;
  milestone?: string;
  dueDate?: Date;
  dependencies?: string[];
  acceptanceCriteria: string[];
}

export interface TaskAnalysis {
  tasks: Task[];
  summary: string;
  recommendations: string[];
  estimatedTotalHours: number;
}

export interface CodeAnalysis {
  filePath: string;
  issues: string[];
  improvements: string[];
  complexity: 'low' | 'medium' | 'high';
  maintainability: 'good' | 'fair' | 'poor';
}

class TaskPlannerAgent {
  private static instance: TaskPlannerAgent;
  private octokit: Octokit | null = null;
  private repository: string;
  private owner: string;

  private constructor() {
    this.repository = process.env.GITHUB_REPOSITORY_NAME || 'skiper-ui-clone';
    this.owner = process.env.GITHUB_REPOSITORY_OWNER || 'innovars_lab';
    
    const token = process.env.GITHUB_TOKEN;
    if (token) {
      this.octokit = new Octokit({ auth: token });
      logger.info('GitHub API initialized for task planning', 'task-planner');
    } else {
      logger.warn('GitHub token not found, task planning will be limited', 'task-planner');
    }
  }

  public static getInstance(): TaskPlannerAgent {
    if (!TaskPlannerAgent.instance) {
      TaskPlannerAgent.instance = new TaskPlannerAgent();
    }
    return TaskPlannerAgent.instance;
  }

  private async analyzeCodebase(): Promise<CodeAnalysis[]> {
    // This would typically analyze the actual codebase
    // For now, we'll return a mock analysis
    return [
      {
        filePath: 'components/dashboard/DashboardOverview.tsx',
        issues: ['Missing error boundaries', 'No loading states', 'Hardcoded data'],
        improvements: ['Add error handling', 'Implement loading skeletons', 'Make data dynamic'],
        complexity: 'medium',
        maintainability: 'fair',
      },
      {
        filePath: 'lib/ai/gemini-service.ts',
        issues: ['No rate limiting', 'Missing retry logic', 'Inconsistent error handling'],
        improvements: ['Add rate limiting', 'Implement exponential backoff', 'Standardize error responses'],
        complexity: 'high',
        maintainability: 'good',
      },
    ];
  }

  private async generateTasksFromAnalysis(analysis: CodeAnalysis[]): Promise<Task[]> {
    const tasks: Task[] = [];

    for (const fileAnalysis of analysis) {
      // Generate tasks for each issue
      for (const issue of fileAnalysis.issues) {
        const task: Task = {
          id: `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          title: `Fix: ${issue} in ${fileAnalysis.filePath}`,
          description: `Address the following issue in ${fileAnalysis.filePath}: ${issue}`,
          type: 'bug',
          priority: fileAnalysis.complexity === 'high' ? 'high' : 'medium',
          estimatedHours: this.estimateHours(issue, fileAnalysis.complexity),
          labels: ['bug', 'maintenance', fileAnalysis.filePath.split('/')[0]],
          acceptanceCriteria: [
            `Issue "${issue}" is resolved`,
            'Code follows project standards',
            'Tests are updated if necessary',
            'Documentation is updated if needed',
          ],
        };
        tasks.push(task);
      }

      // Generate improvement tasks
      for (const improvement of fileAnalysis.improvements) {
        const task: Task = {
          id: `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          title: `Improve: ${improvement} in ${fileAnalysis.filePath}`,
          description: `Implement the following improvement in ${fileAnalysis.filePath}: ${improvement}`,
          type: 'improvement',
          priority: 'medium',
          estimatedHours: this.estimateHours(improvement, fileAnalysis.complexity),
          labels: ['enhancement', 'improvement', fileAnalysis.filePath.split('/')[0]],
          acceptanceCriteria: [
            `Improvement "${improvement}" is implemented`,
            'Performance is maintained or improved',
            'Code quality is enhanced',
            'Tests cover new functionality',
          ],
        };
        tasks.push(task);
      }
    }

    return tasks;
  }

  private estimateHours(description: string, complexity: 'low' | 'medium' | 'high'): number {
    const baseHours = {
      low: 1,
      medium: 3,
      high: 6,
    };

    // Adjust based on description keywords
    let multiplier = 1;
    if (description.includes('refactor') || description.includes('rewrite')) {
      multiplier = 1.5;
    }
    if (description.includes('test') || description.includes('testing')) {
      multiplier = 0.8;
    }
    if (description.includes('documentation') || description.includes('docs')) {
      multiplier = 0.6;
    }

    return Math.ceil(baseHours[complexity] * multiplier);
  }

  private async createGitHubIssue(task: Task): Promise<number | null> {
    if (!this.octokit) {
      logger.warn('GitHub API not available, cannot create issue', 'task-planner');
      return null;
    }

    try {
      const issueBody = this.formatIssueBody(task);
      
      const { data } = await this.octokit.rest.issues.create({
        owner: this.owner,
        repo: this.repository,
        title: task.title,
        body: issueBody,
        labels: task.labels,
        assignee: task.assignee,
        milestone: task.milestone ? parseInt(task.milestone) : undefined,
      });

      logger.info(`Created GitHub issue #${data.number} for task: ${task.title}`, 'task-planner');
      return data.number;
    } catch (error) {
      logger.error(`Failed to create GitHub issue for task: ${task.title}`, 'task-planner', error);
      return null;
    }
  }

  private formatIssueBody(task: Task): string {
    return `## Description
${task.description}

## Type
${task.type}

## Priority
${task.priority}

## Estimated Hours
${task.estimatedHours} hours

## Acceptance Criteria
${task.acceptanceCriteria.map(criteria => `- [ ] ${criteria}`).join('\n')}

## Dependencies
${task.dependencies?.length ? task.dependencies.map(dep => `- ${dep}`).join('\n') : 'None'}

## Additional Notes
This task was automatically generated by the AI Task Planner Agent.
`;
  }

  public async analyzeAndPlanTasks(): Promise<TaskAnalysis> {
    logger.info('Starting codebase analysis for task planning', 'task-planner');

    try {
      // Analyze codebase
      const codeAnalysis = await this.analyzeCodebase();
      
      // Generate tasks from analysis
      const tasks = await this.generateTasksFromAnalysis(codeAnalysis);
      
      // Calculate summary
      const totalHours = tasks.reduce((sum, task) => sum + task.estimatedHours, 0);
      const taskCounts = tasks.reduce((counts, task) => {
        counts[task.type] = (counts[task.type] || 0) + 1;
        return counts;
      }, {} as Record<string, number>);

      const summary = `Analysis complete: Found ${tasks.length} tasks across ${codeAnalysis.length} files. ` +
        `Total estimated effort: ${totalHours} hours. ` +
        `Task breakdown: ${Object.entries(taskCounts).map(([type, count]) => `${count} ${type}s`).join(', ')}.`;

      // Generate recommendations using AI
      const recommendations = await this.generateRecommendations(tasks, codeAnalysis);

      return {
        tasks,
        summary,
        recommendations,
        estimatedTotalHours: totalHours,
      };
    } catch (error) {
      logger.error('Failed to analyze and plan tasks', 'task-planner', error);
      throw error;
    }
  }

  private async generateRecommendations(tasks: Task[], codeAnalysis: CodeAnalysis[]): Promise<string[]> {
    try {
      const prompt = `Based on the following codebase analysis and generated tasks, provide 5 strategic recommendations for improving the project:

Code Analysis:
${codeAnalysis.map(analysis => 
  `File: ${analysis.filePath}
  Issues: ${analysis.issues.join(', ')}
  Improvements: ${analysis.improvements.join(', ')}
  Complexity: ${analysis.complexity}
  Maintainability: ${analysis.maintainability}`
).join('\n\n')}

Generated Tasks: ${tasks.length} tasks totaling ${tasks.reduce((sum, task) => sum + task.estimatedHours, 0)} hours

Please provide actionable recommendations that focus on:
1. Technical debt reduction
2. Performance improvements
3. Developer experience enhancements
4. Code quality improvements
5. Strategic project direction

Format each recommendation as a clear, actionable statement.`;

      const response = await aiRouter.processRequest({
        prompt,
        taskType: 'content_generation',
        priority: 'medium',
      });

      return response.content.split('\n').filter(line => line.trim()).slice(0, 5);
    } catch (error) {
      logger.error('Failed to generate recommendations', 'task-planner', error);
      return [
        'Implement comprehensive error handling across all components',
        'Add automated testing for critical user flows',
        'Optimize bundle size and implement code splitting',
        'Establish consistent coding standards and linting rules',
        'Create comprehensive documentation for the codebase',
      ];
    }
  }

  public async createTasksInGitHub(tasks: Task[]): Promise<{ created: number; failed: number }> {
    let created = 0;
    let failed = 0;

    for (const task of tasks) {
      const issueNumber = await this.createGitHubIssue(task);
      if (issueNumber) {
        created++;
      } else {
        failed++;
      }
    }

    logger.info(`Task creation complete: ${created} created, ${failed} failed`, 'task-planner');
    return { created, failed };
  }

  public async getExistingIssues(): Promise<any[]> {
    if (!this.octokit) {
      return [];
    }

    try {
      const { data } = await this.octokit.rest.issues.listForRepo({
        owner: this.owner,
        repo: this.repository,
        state: 'open',
        per_page: 100,
      });

      return data;
    } catch (error) {
      logger.error('Failed to fetch existing issues', 'task-planner', error);
      return [];
    }
  }

  public async updateTaskPriority(taskId: string, priority: 'low' | 'medium' | 'high' | 'critical'): Promise<boolean> {
    if (!this.octokit) {
      return false;
    }

    try {
      await this.octokit.rest.issues.update({
        owner: this.owner,
        repo: this.repository,
        issue_number: parseInt(taskId),
        labels: [`priority-${priority}`],
      });

      logger.info(`Updated task ${taskId} priority to ${priority}`, 'task-planner');
      return true;
    } catch (error) {
      logger.error(`Failed to update task ${taskId} priority`, 'task-planner', error);
      return false;
    }
  }
}

// Export singleton instance
export const taskPlanner = TaskPlannerAgent.getInstance();

// Convenience functions
export const analyzeCodebase = () => taskPlanner.analyzeAndPlanTasks();
export const createTasksInGitHub = (tasks: Task[]) => taskPlanner.createTasksInGitHub(tasks);
export const getExistingIssues = () => taskPlanner.getExistingIssues();
