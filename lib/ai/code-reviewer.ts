/**
 * AI Code Reviewer Agent
 * Automatically reviews code and generates feedback for pull requests
 */

import { Octokit } from '@octokit/rest';
import { logger } from '../logger';
import { aiRouter } from './model-router';

export interface CodeReview {
  id: string;
  pullRequestNumber: number;
  status: 'approved' | 'changes_requested' | 'commented';
  comments: ReviewComment[];
  summary: string;
  suggestions: string[];
  securityIssues: SecurityIssue[];
  performanceIssues: PerformanceIssue[];
  codeQualityScore: number;
  timestamp: Date;
}

export interface ReviewComment {
  path: string;
  line: number;
  body: string;
  type: 'suggestion' | 'question' | 'bug' | 'security' | 'performance';
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export interface SecurityIssue {
  type: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  suggestion: string;
  line?: number;
  path?: string;
}

export interface PerformanceIssue {
  type: string;
  description: string;
  impact: 'low' | 'medium' | 'high';
  suggestion: string;
  line?: number;
  path?: string;
}

export interface PullRequestData {
  number: number;
  title: string;
  body: string;
  files: PullRequestFile[];
  baseBranch: string;
  headBranch: string;
  author: string;
}

export interface PullRequestFile {
  filename: string;
  status: 'added' | 'modified' | 'removed' | 'renamed';
  additions: number;
  deletions: number;
  changes: number;
  patch?: string;
  content?: string;
}

class AICodeReviewer {
  private static instance: AICodeReviewer;
  private octokit: Octokit | null = null;
  private repository: string;
  private owner: string;

  private constructor() {
    this.repository = process.env.GITHUB_REPOSITORY_NAME || 'skiper-ui-clone';
    this.owner = process.env.GITHUB_REPOSITORY_OWNER || 'innovars_lab';
    
    const token = process.env.GITHUB_TOKEN;
    if (token) {
      this.octokit = new Octokit({ auth: token });
      logger.info('GitHub API initialized for code review', 'ai-reviewer');
    } else {
      logger.warn('GitHub token not found, code review will be limited', 'ai-reviewer');
    }
  }

  public static getInstance(): AICodeReviewer {
    if (!AICodeReviewer.instance) {
      AICodeReviewer.instance = new AICodeReviewer();
    }
    return AICodeReviewer.instance;
  }

  private async fetchPullRequestData(prNumber: number): Promise<PullRequestData | null> {
    if (!this.octokit) {
      return null;
    }

    try {
      const { data: pr } = await this.octokit.rest.pulls.get({
        owner: this.owner,
        repo: this.repository,
        pull_number: prNumber,
      });

      const { data: files } = await this.octokit.rest.pulls.listFiles({
        owner: this.owner,
        repo: this.repository,
        pull_number: prNumber,
      });

      const pullRequestFiles: PullRequestFile[] = files.map(file => ({
        filename: file.filename,
        status: file.status as any,
        additions: file.additions,
        deletions: file.deletions,
        changes: file.changes,
        patch: file.patch,
      }));

      return {
        number: pr.number,
        title: pr.title,
        body: pr.body || '',
        files: pullRequestFiles,
        baseBranch: pr.base.ref,
        headBranch: pr.head.ref,
        author: pr.user?.login || 'unknown',
      };
    } catch (error) {
      logger.error(`Failed to fetch pull request ${prNumber}`, 'ai-reviewer', error);
      return null;
    }
  }

  private async analyzeCodeFile(filename: string, content: string, patch?: string): Promise<{
    comments: ReviewComment[];
    securityIssues: SecurityIssue[];
    performanceIssues: PerformanceIssue[];
    qualityScore: number;
  }> {
    const comments: ReviewComment[] = [];
    const securityIssues: SecurityIssue[] = [];
    const performanceIssues: PerformanceIssue[] = [];
    let qualityScore = 100;

    try {
      // Analyze code with AI
      const analysisPrompt = `Review the following ${filename} file for code quality, security issues, and performance problems:

\`\`\`
${content}
\`\`\`

Please provide a comprehensive review focusing on:
1. Code quality and best practices
2. Security vulnerabilities
3. Performance issues
4. Maintainability concerns
5. TypeScript/JavaScript specific issues
6. React/Next.js specific best practices

Format your response as JSON with the following structure:
{
  "comments": [
    {
      "line": number,
      "type": "suggestion|question|bug|security|performance",
      "severity": "low|medium|high|critical",
      "body": "detailed comment"
    }
  ],
  "securityIssues": [
    {
      "type": "issue type",
      "description": "description",
      "severity": "low|medium|high|critical",
      "suggestion": "how to fix",
      "line": number
    }
  ],
  "performanceIssues": [
    {
      "type": "issue type",
      "description": "description",
      "impact": "low|medium|high",
      "suggestion": "how to fix",
      "line": number
    }
  ],
  "qualityScore": number
}`;

      const response = await aiRouter.processRequest({
        prompt: analysisPrompt,
        taskType: 'code_review',
        priority: 'high',
      });

      // Parse AI response
      try {
        const analysis = JSON.parse(response.content);
        
        // Process comments
        if (analysis.comments) {
          for (const comment of analysis.comments) {
            comments.push({
              path: filename,
              line: comment.line || 1,
              body: comment.body,
              type: comment.type || 'suggestion',
              severity: comment.severity || 'medium',
            });
          }
        }

        // Process security issues
        if (analysis.securityIssues) {
          for (const issue of analysis.securityIssues) {
            securityIssues.push({
              type: issue.type,
              description: issue.description,
              severity: issue.severity || 'medium',
              suggestion: issue.suggestion,
              line: issue.line,
              path: filename,
            });
          }
        }

        // Process performance issues
        if (analysis.performanceIssues) {
          for (const issue of analysis.performanceIssues) {
            performanceIssues.push({
              type: issue.type,
              description: issue.description,
              impact: issue.impact || 'medium',
              suggestion: issue.suggestion,
              line: issue.line,
              path: filename,
            });
          }
        }

        qualityScore = analysis.qualityScore || 100;
      } catch (parseError) {
        logger.error('Failed to parse AI analysis response', 'ai-reviewer', parseError);
        
        // Fallback: create a general comment
        comments.push({
          path: filename,
          line: 1,
          body: 'AI analysis completed but response format was invalid. Please review manually.',
          type: 'suggestion',
          severity: 'low',
        });
      }

    } catch (error) {
      logger.error(`Failed to analyze file ${filename}`, 'ai-reviewer', error);
      
      comments.push({
        path: filename,
        line: 1,
        body: 'Failed to analyze this file. Please review manually.',
        type: 'question',
        severity: 'low',
      });
    }

    return { comments, securityIssues, performanceIssues, qualityScore };
  }

  private async generateReviewSummary(
    prData: PullRequestData,
    allComments: ReviewComment[],
    allSecurityIssues: SecurityIssue[],
    allPerformanceIssues: PerformanceIssue[],
    averageQualityScore: number
  ): Promise<string> {
    try {
      const summaryPrompt = `Generate a comprehensive code review summary for pull request #${prData.number}:

Title: ${prData.title}
Author: ${prData.author}
Files changed: ${prData.files.length}
Lines added: ${prData.files.reduce((sum, file) => sum + file.additions, 0)}
Lines deleted: ${prData.files.reduce((sum, file) => sum + file.deletions, 0)}

Issues found:
- Comments: ${allComments.length}
- Security issues: ${allSecurityIssues.length}
- Performance issues: ${allPerformanceIssues.length}
- Average quality score: ${averageQualityScore}/100

Please provide a professional summary that:
1. Acknowledges the work done
2. Highlights key issues found
3. Provides overall assessment
4. Suggests next steps
5. Maintains a constructive tone

Keep it concise but comprehensive.`;

      const response = await aiRouter.processRequest({
        prompt: summaryPrompt,
        taskType: 'content_generation',
        priority: 'medium',
      });

      return response.content;
    } catch (error) {
      logger.error('Failed to generate review summary', 'ai-reviewer', error);
      return `Code review completed for PR #${prData.number}. Found ${allComments.length} comments, ${allSecurityIssues.length} security issues, and ${allPerformanceIssues.length} performance issues. Overall quality score: ${averageQualityScore}/100.`;
    }
  }

  private generateSuggestions(
    allComments: ReviewComment[],
    allSecurityIssues: SecurityIssue[],
    allPerformanceIssues: PerformanceIssue[]
  ): string[] {
    const suggestions: string[] = [];

    // Security suggestions
    const criticalSecurityIssues = allSecurityIssues.filter(issue => issue.severity === 'critical');
    if (criticalSecurityIssues.length > 0) {
      suggestions.push('Address critical security issues before merging');
    }

    // Performance suggestions
    const highImpactPerformanceIssues = allPerformanceIssues.filter(issue => issue.impact === 'high');
    if (highImpactPerformanceIssues.length > 0) {
      suggestions.push('Consider addressing high-impact performance issues');
    }

    // Code quality suggestions
    const highSeverityComments = allComments.filter(comment => comment.severity === 'high');
    if (highSeverityComments.length > 0) {
      suggestions.push('Review and address high-severity code quality issues');
    }

    // General suggestions
    if (allComments.length > 10) {
      suggestions.push('Consider breaking this PR into smaller, more focused changes');
    }

    if (allSecurityIssues.length > 0) {
      suggestions.push('Run security scan before merging');
    }

    if (allPerformanceIssues.length > 0) {
      suggestions.push('Consider performance testing for affected components');
    }

    return suggestions;
  }

  public async reviewPullRequest(prNumber: number): Promise<CodeReview | null> {
    logger.info(`Starting AI code review for PR #${prNumber}`, 'ai-reviewer');

    try {
      // Fetch pull request data
      const prData = await this.fetchPullRequestData(prNumber);
      if (!prData) {
        throw new Error('Failed to fetch pull request data');
      }

      const allComments: ReviewComment[] = [];
      const allSecurityIssues: SecurityIssue[] = [];
      const allPerformanceIssues: PerformanceIssue[] = [];
      const qualityScores: number[] = [];

      // Analyze each file
      for (const file of prData.files) {
        if (file.status === 'removed') continue;

        // For now, we'll analyze based on patch content
        // In a real implementation, you'd fetch the full file content
        const fileContent = file.patch || '// File content not available for analysis';
        
        const analysis = await this.analyzeCodeFile(file.filename, fileContent, file.patch);
        
        allComments.push(...analysis.comments);
        allSecurityIssues.push(...analysis.securityIssues);
        allPerformanceIssues.push(...analysis.performanceIssues);
        qualityScores.push(analysis.qualityScore);
      }

      // Calculate average quality score
      const averageQualityScore = qualityScores.length > 0 
        ? Math.round(qualityScores.reduce((sum, score) => sum + score, 0) / qualityScores.length)
        : 100;

      // Generate summary and suggestions
      const summary = await this.generateReviewSummary(
        prData,
        allComments,
        allSecurityIssues,
        allPerformanceIssues,
        averageQualityScore
      );

      const suggestions = this.generateSuggestions(
        allComments,
        allSecurityIssues,
        allPerformanceIssues
      );

      // Determine review status
      let status: 'approved' | 'changes_requested' | 'commented' = 'approved';
      if (allSecurityIssues.some(issue => issue.severity === 'critical')) {
        status = 'changes_requested';
      } else if (allComments.length > 0 || allSecurityIssues.length > 0 || allPerformanceIssues.length > 0) {
        status = 'commented';
      }

      const review: CodeReview = {
        id: `review-${prNumber}-${Date.now()}`,
        pullRequestNumber: prNumber,
        status,
        comments: allComments,
        summary,
        suggestions,
        securityIssues: allSecurityIssues,
        performanceIssues: allPerformanceIssues,
        codeQualityScore: averageQualityScore,
        timestamp: new Date(),
      };

      logger.info(`AI code review completed for PR #${prNumber}`, 'ai-reviewer', {
        status: review.status,
        commentsCount: review.comments.length,
        securityIssuesCount: review.securityIssues.length,
        performanceIssuesCount: review.performanceIssues.length,
        qualityScore: review.codeQualityScore,
      });

      return review;
    } catch (error) {
      logger.error(`Failed to review pull request ${prNumber}`, 'ai-reviewer', error);
      return null;
    }
  }

  public async postReviewToGitHub(review: CodeReview): Promise<boolean> {
    if (!this.octokit) {
      logger.warn('GitHub API not available, cannot post review', 'ai-reviewer');
      return false;
    }

    try {
      // Post review summary as a comment
      const commentBody = `## 🤖 AI Code Review Summary

${review.summary}

### 📊 Review Statistics
- **Quality Score**: ${review.codeQualityScore}/100
- **Comments**: ${review.comments.length}
- **Security Issues**: ${review.securityIssues.length}
- **Performance Issues**: ${review.performanceIssues.length}

### 🔒 Security Issues
${review.securityIssues.length > 0 
  ? review.securityIssues.map(issue => `- **${issue.severity.toUpperCase()}**: ${issue.description}`).join('\n')
  : 'No security issues found ✅'
}

### ⚡ Performance Issues
${review.performanceIssues.length > 0 
  ? review.performanceIssues.map(issue => `- **${issue.impact.toUpperCase()}**: ${issue.description}`).join('\n')
  : 'No performance issues found ✅'
}

### 💡 Suggestions
${review.suggestions.map(suggestion => `- ${suggestion}`).join('\n')}

---
*This review was generated by the AI Code Reviewer Agent*`;

      await this.octokit.rest.issues.createComment({
        owner: this.owner,
        repo: this.repository,
        issue_number: review.pullRequestNumber,
        body: commentBody,
      });

      // Post individual comments for specific lines
      for (const comment of review.comments) {
        if (comment.severity === 'high' || comment.severity === 'critical') {
          await this.octokit.rest.pulls.createReviewComment({
            owner: this.owner,
            repo: this.repository,
            pull_number: review.pullRequestNumber,
            body: `**${comment.type.toUpperCase()}**: ${comment.body}`,
            path: comment.path,
            line: comment.line,
          });
        }
      }

      logger.info(`Posted AI review to GitHub for PR #${review.pullRequestNumber}`, 'ai-reviewer');
      return true;
    } catch (error) {
      logger.error(`Failed to post review to GitHub for PR #${review.pullRequestNumber}`, 'ai-reviewer', error);
      return false;
    }
  }
}

// Export singleton instance
export const aiCodeReviewer = AICodeReviewer.getInstance();

// Convenience functions
export const reviewPullRequest = (prNumber: number) => aiCodeReviewer.reviewPullRequest(prNumber);
export const postReviewToGitHub = (review: CodeReview) => aiCodeReviewer.postReviewToGitHub(review);
