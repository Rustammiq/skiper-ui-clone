// lib/ai/pr-agent.ts - GitHub PR Agent voor AI-powered code reviews

import { Octokit } from '@octokit/rest';
import { logger } from '../../utils/helpers/logger';
import { GoogleGenerativeAI } from '@google/generative-ai';

export interface PRContext {
  owner: string;
  repo: string;
  pull_number: number;
  title: string;
  body?: string;
  head: {
    sha: string;
    ref: string;
  };
  base: {
    sha: string;
    ref: string;
  };
  user: {
    login: string;
    id: number;
  };
  requested_reviewers?: Array<{
    login: string;
    id: number;
  }>;
}

export interface PRFile {
  filename: string;
  status: 'added' | 'removed' | 'modified' | 'renamed';
  additions: number;
  deletions: number;
  changes: number;
  patch?: string;
  blob_url: string;
  raw_url: string;
}

export interface PRReview {
  review_type: 'approve' | 'request_changes' | 'comment';
  summary: string;
  details: string;
  suggestions: PRSuggestion[];
  confidence: number;
  generatedAt: string;
}

export interface PRSuggestion {
  file: string;
  line?: number;
  type: 'security' | 'performance' | 'maintainability' | 'style' | 'functionality';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  suggestion: string;
  code_example?: string;
}

export interface PRAnalysis {
  overall_score: number; // 0-100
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

class PRAgent {
  private octokit: Octokit | null = null;
  private genAI: GoogleGenerativeAI | null = null;
  private model: any = null;

  constructor() {
    const githubToken = process.env.GITHUB_TOKEN;
    const geminiKey = process.env.GOOGLE_GEMINI_API_KEY || 'AIzaSyDZXEW_17U_diylG2g0Xc0f8BnKACpqLUo';

    if (githubToken) {
      this.octokit = new Octokit({ auth: githubToken });
      logger.info('GitHub PR Agent initialized', 'pr-agent');
    } else {
      logger.warn('No GitHub token found for PR Agent', 'pr-agent');
    }

    if (geminiKey) {
      this.genAI = new GoogleGenerativeAI(geminiKey);
      this.model = this.genAI.getGenerativeModel({
        model: 'gemini-1.5-pro',
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 4000,
          topP: 0.8,
          topK: 40,
        },
      });
      logger.info('PR Agent AI model initialized', 'pr-agent');
    } else {
      logger.error('No AI API key found for PR Agent', 'pr-agent');
    }
  }

  getOctokit(): Octokit | null {
    return this.octokit;
  }

  async getPRData(context: PRContext): Promise<{
    pr: any;
    files: PRFile[];
    commits: any[];
  }> {
    if (!this.octokit) {
      throw new Error('PR Agent not initialized. Please check your GitHub token.');
    }

    try {
      const [pr, files, commits] = await Promise.all([
        this.octokit.pulls.get({
          owner: context.owner,
          repo: context.repo,
          pull_number: context.pull_number,
        }),
        this.octokit.pulls.listFiles({
          owner: context.owner,
          repo: context.repo,
          pull_number: context.pull_number,
        }),
        this.octokit.pulls.listCommits({
          owner: context.owner,
          repo: context.repo,
          pull_number: context.pull_number,
        }),
      ]);

      return {
        pr: pr.data,
        files: files.data,
        commits: commits.data,
      };
    } catch (error) {
      logger.error('Failed to fetch PR data', 'pr-agent', error);
      throw new Error('Failed to fetch pull request data');
    }
  }

  async analyzePR(context: PRContext): Promise<PRAnalysis> {
    if (!this.model) {
      throw new Error('PR Agent AI not initialized. Please check your API key.');
    }

    try {
      const { pr, files, commits } = await this.getPRData(context);

      const systemPrompt = `Je bent een expert software engineer en code reviewer.
      Analyseer deze pull request en geef een gedetailleerde beoordeling.
      Focus op code kwaliteit, security, performance, en maintainability.`;

      const prSummary = `
PULL REQUEST: ${pr.title}
DESCRIPTION: ${pr.body || 'Geen beschrijving'}
AUTHOR: ${pr.user.login}
BRANCH: ${pr.head.ref} -> ${pr.base.ref}
COMMITS: ${commits.length}
FILES CHANGED: ${files.length}

FILES SUMMARY:
${files.slice(0, 20).map(f => `- ${f.filename} (${f.status}): +${f.additions} -${f.deletions}`).join('\n')}

LARGEST CHANGES:
${files
    .sort((a, b) => b.changes - a.changes)
    .slice(0, 5)
    .map(f => `- ${f.filename}: ${f.changes} changes`)
    .join('\n')}
      `.trim();

      const userPrompt = `${systemPrompt}

${prSummary}

Geef je analyse in het volgende JSON format:
{
  "overall_score": 0-100,
  "summary": "Korte samenvatting van de PR",
  "strengths": ["array", "of", "strengths"],
  "concerns": ["array", "of", "concerns"],
  "recommendations": ["array", "of", "recommendations"],
  "files_analyzed": ${files.length},
  "lines_changed": ${files.reduce((sum, f) => sum + f.changes, 0)},
  "complexity_score": 1-10,
  "security_issues": 0,
  "performance_issues": 0
}`;

      const result = await this.model.generateContent(userPrompt);
      const { response } = result;
      const text = response.text();

      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('Invalid AI response format');
      }

      const analysis: PRAnalysis = JSON.parse(jsonMatch[0]);

      logger.info('PR analysis completed', 'pr-agent', {
        owner: context.owner,
        repo: context.repo,
        pr: context.pull_number,
        score: analysis.overall_score,
      });

      return analysis;
    } catch (error) {
      logger.error('PR analysis failed', 'pr-agent', error);
      throw new Error('Failed to analyze pull request');
    }
  }

  async generateReview(context: PRContext): Promise<PRReview> {
    if (!this.model) {
      throw new Error('PR Agent AI not initialized. Please check your API key.');
    }

    try {
      const { pr, files } = await this.getPRData(context);
      const analysis = await this.analyzePR(context);

      const systemPrompt = `Je bent een ervaren software engineer die pull request reviews doet.
      Geef constructieve feedback met specifieke suggesties voor verbetering.
      Focus op code kwaliteit, best practices, en potentiële problemen.`;

      let reviewContent = `
PULL REQUEST REVIEW

Titel: ${pr.title}
Auteur: ${pr.user.login}
Bestemming: ${pr.base.ref}

OVERALL SCORE: ${analysis.overall_score}/100

SAMENVATTING:
${analysis.summary}

STERKTES:
${analysis.strengths.map(s => `✓ ${s}`).join('\n')}

ZORGEN:
${analysis.concerns.map(c => `⚠ ${c}`).join('\n')}

AANBEVELINGEN:
${analysis.recommendations.map(r => `💡 ${r}`).join('\n')}

TECHNISCHE DETAILS:
- Bestanden geanalyseerd: ${analysis.files_analyzed}
- Lijnen gewijzigd: ${analysis.lines_changed}
- Complexiteit score: ${analysis.complexity_score}/10
- Security issues: ${analysis.security_issues}
- Performance issues: ${analysis.performance_issues}
      `.trim();

      // Add file-specific suggestions
      if (files.length > 0) {
        reviewContent += '\n\nBESTANDSSPECIFIEKE SUGGESTIES:\n';

        // Analyze top changed files for detailed suggestions
        const topFiles = files
          .sort((a, b) => b.changes - a.changes)
          .slice(0, 5);

        for (const file of topFiles) {
          if (file.patch && file.changes > 10) {
            try {
              const fileAnalysis = await this.analyzeFile(file);
              if (fileAnalysis.suggestions.length > 0) {
                reviewContent += `\n📄 ${file.filename}:\n`;
                fileAnalysis.suggestions.slice(0, 3).forEach(suggestion => {
                  reviewContent += `  - ${suggestion.title}: ${suggestion.description}\n`;
                });
              }
            } catch (error) {
              logger.warn(`Failed to analyze file ${file.filename}`, 'pr-agent', error);
            }
          }
        }
      }

      const reviewType = analysis.overall_score >= 80 ? 'approve' :
        analysis.overall_score >= 60 ? 'comment' : 'request_changes';

      const suggestions: PRSuggestion[] = [];

      // Generate specific suggestions based on analysis
      if (analysis.security_issues > 0) {
        suggestions.push({
          file: 'multiple',
          type: 'security',
          severity: 'high',
          title: 'Security Review Required',
          description: `${analysis.security_issues} potential security issues detected`,
          suggestion: 'Review code for security vulnerabilities and ensure proper input validation',
        });
      }

      if (analysis.performance_issues > 0) {
        suggestions.push({
          file: 'multiple',
          type: 'performance',
          severity: 'medium',
          title: 'Performance Optimization',
          description: `${analysis.performance_issues} potential performance issues detected`,
          suggestion: 'Consider optimizing loops, database queries, and memory usage',
        });
      }

      const review: PRReview = {
        review_type: reviewType,
        summary: analysis.summary,
        details: reviewContent,
        suggestions,
        confidence: 0.85,
        generatedAt: new Date().toISOString(),
      };

      logger.info('PR review generated', 'pr-agent', {
        owner: context.owner,
        repo: context.repo,
        pr: context.pull_number,
        type: reviewType,
      });

      return review;
    } catch (error) {
      logger.error('PR review generation failed', 'pr-agent', error);
      throw new Error('Failed to generate pull request review');
    }
  }

  private async analyzeFile(file: PRFile): Promise<{ suggestions: PRSuggestion[] }> {
    if (!this.model || !file.patch) {
      return { suggestions: [] };
    }

    try {
      const systemPrompt = `Analyseer deze code changes en geef specifieke suggesties voor verbetering.
      Focus op code kwaliteit, best practices, en potentiële problemen.`;

      const userPrompt = `${systemPrompt}

BESTAND: ${file.filename}
STATUS: ${file.status}
WIJZIGINGEN: +${file.additions} -${file.deletions}

CODE DIFF:
${file.patch}

Geef suggesties in het volgende JSON format:
[{
  "type": "security|performance|maintainability|style|functionality",
  "severity": "low|medium|high|critical",
  "title": "Korte titel",
  "description": "Beschrijving van het probleem",
  "suggestion": "Specifieke suggestie voor verbetering",
  "code_example": "Optioneel code voorbeeld"
}]`;

      const result = await this.model.generateContent(userPrompt);
      const { response } = result;
      const text = response.text();

      const jsonMatch = text.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        const suggestions: Omit<PRSuggestion, 'file'>[] = JSON.parse(jsonMatch[0]);
        return {
          suggestions: suggestions.map(s => ({ ...s, file: file.filename })),
        };
      }

      return { suggestions: [] };
    } catch (error) {
      logger.warn(`File analysis failed for ${file.filename}`, 'pr-agent', error);
      return { suggestions: [] };
    }
  }

  async postReview(context: PRContext, review: PRReview): Promise<void> {
    if (!this.octokit) {
      throw new Error('PR Agent not initialized. Please check your GitHub token.');
    }

    try {
      // Create review comment
      await this.octokit.pulls.createReview({
        owner: context.owner,
        repo: context.repo,
        pull_number: context.pull_number,
        body: review.details,
        event: review.review_type.toUpperCase() as 'APPROVE' | 'REQUEST_CHANGES' | 'COMMENT',
      });

      // Add individual comments for suggestions
      for (const suggestion of review.suggestions.slice(0, 5)) {
        try {
          // For now, add general comment. In production, you'd want to add line-specific comments
          await this.octokit.issues.createComment({
            owner: context.owner,
            repo: context.repo,
            issue_number: context.pull_number,
            body: `## ${suggestion.title} (${suggestion.severity})
${suggestion.description}

**Suggestie:** ${suggestion.suggestion}
${suggestion.code_example ? `\`\`\`\n${suggestion.code_example}\n\`\`\`` : ''}`,
          });
        } catch (error) {
          logger.warn(`Failed to post suggestion comment for ${suggestion.title}`, 'pr-agent', error);
        }
      }

      logger.info('PR review posted to GitHub', 'pr-agent', {
        owner: context.owner,
        repo: context.repo,
        pr: context.pull_number,
      });
    } catch (error) {
      logger.error('Failed to post PR review', 'pr-agent', error);
      throw new Error('Failed to post pull request review');
    }
  }

  async describePR(context: PRContext): Promise<string> {
    if (!this.model) {
      throw new Error('PR Agent AI not initialized. Please check your API key.');
    }

    try {
      const { pr, files, commits } = await this.getPRData(context);

      const systemPrompt = `Je bent een technical writer die pull requests beschrijft.
      Geef een duidelijke, beknopte beschrijving van wat deze PR doet.`;

      const prInfo = `
TITEL: ${pr.title}
BESCHRIJVING: ${pr.body || 'Geen beschrijving'}
AUTEUR: ${pr.user.login}
BRANCHES: ${pr.head.ref} → ${pr.base.ref}

COMMITS (${commits.length}):
${commits.slice(0, 5).map(c => `- ${c.commit.message.split('\n')[0]}`).join('\n')}

FILES CHANGED (${files.length}):
${files.slice(0, 10).map(f => `- ${f.filename} (${f.status})`).join('\n')}
${files.length > 10 ? `... en ${files.length - 10} meer bestanden` : ''}
      `.trim();

      const userPrompt = `${systemPrompt}

${prInfo}

Schrijf een duidelijke beschrijving van deze pull request in het Nederlands.
Focus op wat er is toegevoegd, gewijzigd, of verwijderd.
Wees specifiek maar beknopt.`;

      const result = await this.model.generateContent(userPrompt);
      const { response } = result;
      const description = response.text();

      logger.info('PR description generated', 'pr-agent', {
        owner: context.owner,
        repo: context.repo,
        pr: context.pull_number,
      });

      return description.trim();
    } catch (error) {
      logger.error('PR description generation failed', 'pr-agent', error);
      throw new Error('Failed to generate pull request description');
    }
  }

  isConfigured(): boolean {
    return Boolean(this.octokit && this.genAI);
  }

  getCapabilities(): string[] {
    return [
      'analyze_pr',
      'generate_review',
      'describe_pr',
      'post_review',
      'get_pr_data',
    ];
  }
}

// Export singleton instance
export const prAgent = new PRAgent();

// Export class for testing
export { PRAgent };
