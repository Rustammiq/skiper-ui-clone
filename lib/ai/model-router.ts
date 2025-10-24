/**
 * AI Model Router and Context Caching System
 * Intelligent routing between different AI models with caching for optimal performance
 */

import { geminiService } from './gemini-service';
import { glmService } from './glm-service';
import { logger } from '../logger';

export interface AIModel {
  name: string;
  provider: 'gemini' | 'glm' | 'claude' | 'openai';
  capabilities: string[];
  maxTokens: number;
  costPerToken: number;
  speed: 'fast' | 'medium' | 'slow';
  quality: 'high' | 'medium' | 'low';
  isAvailable: boolean;
}

export interface AIRequest {
  prompt: string;
  context?: string;
  taskType: 'code_generation' | 'code_refactoring' | 'code_explanation' | 'code_debugging' | 'code_optimization' | 'test_generation' | 'chat' | 'content_generation';
  language?: string;
  temperature?: number;
  maxTokens?: number;
  priority?: 'high' | 'medium' | 'low';
  userId?: string;
}

export interface AIResponse {
  content: string;
  model: string;
  provider: string;
  tokensUsed: number;
  cost: number;
  responseTime: number;
  cached: boolean;
}

export interface CacheEntry {
  key: string;
  content: string;
  model: string;
  timestamp: number;
  ttl: number;
  hitCount: number;
}

class AIModelRouter {
  private static instance: AIModelRouter;
  private models: AIModel[] = [];
  private cache: Map<string, CacheEntry> = new Map();
  private cacheStats = {
    hits: 0,
    misses: 0,
    totalRequests: 0,
  };

  private constructor() {
    this.initializeModels();
    this.startCacheCleanup();
  }

  public static getInstance(): AIModelRouter {
    if (!AIModelRouter.instance) {
      AIModelRouter.instance = new AIModelRouter();
    }
    return AIModelRouter.instance;
  }

  private initializeModels(): void {
    this.models = [
      {
        name: 'gemini-1.5-pro',
        provider: 'gemini',
        capabilities: ['code_generation', 'code_refactoring', 'code_explanation', 'code_debugging', 'code_optimization', 'test_generation', 'chat', 'content_generation'],
        maxTokens: 8192,
        costPerToken: 0.000001,
        speed: 'medium',
        quality: 'high',
        isAvailable: geminiService.isConfigured(),
      },
      {
        name: 'gemini-1.5-flash',
        provider: 'gemini',
        capabilities: ['code_generation', 'code_explanation', 'chat', 'content_generation'],
        maxTokens: 4096,
        costPerToken: 0.0000005,
        speed: 'fast',
        quality: 'medium',
        isAvailable: geminiService.isConfigured(),
      },
      {
        name: 'glm-4-plus',
        provider: 'glm',
        capabilities: ['code_generation', 'code_refactoring', 'code_explanation', 'code_debugging', 'code_optimization', 'test_generation', 'chat', 'content_generation'],
        maxTokens: 6144,
        costPerToken: 0.0000008,
        speed: 'medium',
        quality: 'high',
        isAvailable: glmService.isConfigured(),
      },
    ];
  }

  private generateCacheKey(request: AIRequest): string {
    const normalizedPrompt = request.prompt.toLowerCase().trim();
    const context = request.context || '';
    const taskType = request.taskType;
    const language = request.language || 'javascript';
    
    return `${taskType}:${language}:${normalizedPrompt}:${context}`.replace(/[^a-zA-Z0-9:]/g, '');
  }

  private getCachedResponse(cacheKey: string): CacheEntry | null {
    const entry = this.cache.get(cacheKey);
    if (!entry) {
      this.cacheStats.misses++;
      return null;
    }

    // Check if cache entry is expired
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(cacheKey);
      this.cacheStats.misses++;
      return null;
    }

    // Update hit count
    entry.hitCount++;
    this.cacheStats.hits++;
    return entry;
  }

  private setCachedResponse(cacheKey: string, content: string, model: string): void {
    const ttl = 24 * 60 * 60 * 1000; // 24 hours
    const entry: CacheEntry = {
      key: cacheKey,
      content,
      model,
      timestamp: Date.now(),
      ttl,
      hitCount: 0,
    };

    this.cache.set(cacheKey, entry);
  }

  private selectBestModel(request: AIRequest): AIModel | null {
    const availableModels = this.models.filter(model => model.isAvailable);
    
    if (availableModels.length === 0) {
      logger.error('No AI models available', 'ai-router');
      return null;
    }

    // Filter models by capability
    const capableModels = availableModels.filter(model => 
      model.capabilities.includes(request.taskType)
    );

    if (capableModels.length === 0) {
      logger.warn(`No models available for task type: ${request.taskType}`, 'ai-router');
      return availableModels[0]; // Fallback to any available model
    }

    // Select model based on priority and requirements
    if (request.priority === 'high') {
      // Prioritize quality for high priority requests
      return capableModels.reduce((best, current) => 
        current.quality === 'high' && best.quality !== 'high' ? current : best
      );
    } else if (request.priority === 'low') {
      // Prioritize speed for low priority requests
      return capableModels.reduce((best, current) => 
        current.speed === 'fast' && best.speed !== 'fast' ? current : best
      );
    } else {
      // Balance speed and quality for medium priority
      return capableModels.reduce((best, current) => {
        const currentScore = (current.speed === 'fast' ? 3 : current.speed === 'medium' ? 2 : 1) +
                           (current.quality === 'high' ? 3 : current.quality === 'medium' ? 2 : 1);
        const bestScore = (best.speed === 'fast' ? 3 : best.speed === 'medium' ? 2 : 1) +
                         (best.quality === 'high' ? 3 : best.quality === 'medium' ? 2 : 1);
        return currentScore > bestScore ? current : best;
      });
    }
  }

  private async executeRequest(request: AIRequest, model: AIModel): Promise<AIResponse> {
    const startTime = Date.now();
    let content = '';
    let tokensUsed = 0;

    try {
      switch (model.provider) {
        case 'gemini':
          if (request.taskType === 'code_generation') {
            content = await geminiService.generateCode({
              prompt: request.prompt,
              language: request.language,
              context: request.context,
              temperature: request.temperature,
              maxTokens: request.maxTokens,
            });
          } else if (request.taskType === 'code_refactoring') {
            content = await geminiService.refactorCode({
              code: request.prompt,
              instructions: request.context || '',
              language: request.language,
            });
          } else if (request.taskType === 'code_explanation') {
            content = await geminiService.explainCode(request.prompt, request.language);
          } else if (request.taskType === 'code_debugging') {
            content = await geminiService.debugCode(request.prompt, request.context || '', request.language);
          } else if (request.taskType === 'code_optimization') {
            content = await geminiService.optimizeCode(request.prompt, request.language);
          } else if (request.taskType === 'test_generation') {
            content = await geminiService.generateTests(request.prompt, request.language);
          } else if (request.taskType === 'chat') {
            content = await geminiService.chat([{ role: 'user', content: request.prompt }]);
          }
          break;

        case 'glm':
          if (request.taskType === 'code_generation') {
            content = await glmService.generateCode({
              prompt: request.prompt,
              language: request.language,
              context: request.context,
              temperature: request.temperature,
              maxTokens: request.maxTokens,
            });
          } else if (request.taskType === 'code_refactoring') {
            content = await glmService.refactorCode({
              code: request.prompt,
              instructions: request.context || '',
              language: request.language,
            });
          } else if (request.taskType === 'code_explanation') {
            content = await glmService.explainCode(request.prompt, request.language);
          } else if (request.taskType === 'code_debugging') {
            content = await glmService.debugCode(request.prompt, request.context || '', request.language);
          } else if (request.taskType === 'code_optimization') {
            content = await glmService.optimizeCode(request.prompt, request.language);
          } else if (request.taskType === 'test_generation') {
            content = await glmService.generateTests(request.prompt, request.language);
          }
          break;

        default:
          throw new Error(`Unsupported AI provider: ${model.provider}`);
      }

      const responseTime = Date.now() - startTime;
      const cost = tokensUsed * model.costPerToken;

      return {
        content,
        model: model.name,
        provider: model.provider,
        tokensUsed,
        cost,
        responseTime,
        cached: false,
      };

    } catch (error) {
      logger.error(`AI request failed with model ${model.name}`, 'ai-router', error);
      throw error;
    }
  }

  public async processRequest(request: AIRequest): Promise<AIResponse> {
    this.cacheStats.totalRequests++;

    // Check cache first
    const cacheKey = this.generateCacheKey(request);
    const cachedEntry = this.getCachedResponse(cacheKey);
    
    if (cachedEntry) {
      logger.info('Cache hit for AI request', 'ai-router', { cacheKey, hitCount: cachedEntry.hitCount });
      return {
        content: cachedEntry.content,
        model: cachedEntry.model,
        provider: 'cached',
        tokensUsed: 0,
        cost: 0,
        responseTime: 0,
        cached: true,
      };
    }

    // Select best model
    const selectedModel = this.selectBestModel(request);
    if (!selectedModel) {
      throw new Error('No AI models available');
    }

    logger.info('Processing AI request', 'ai-router', { 
      taskType: request.taskType, 
      model: selectedModel.name,
      priority: request.priority 
    });

    // Execute request
    const response = await this.executeRequest(request, selectedModel);

    // Cache the response
    this.setCachedResponse(cacheKey, response.content, response.model);

    return response;
  }

  public getCacheStats() {
    const hitRate = this.cacheStats.totalRequests > 0 
      ? (this.cacheStats.hits / this.cacheStats.totalRequests) * 100 
      : 0;

    return {
      ...this.cacheStats,
      hitRate: Math.round(hitRate * 100) / 100,
      cacheSize: this.cache.size,
    };
  }

  public clearCache(): void {
    this.cache.clear();
    this.cacheStats = { hits: 0, misses: 0, totalRequests: 0 };
    logger.info('AI cache cleared', 'ai-router');
  }

  public getAvailableModels(): AIModel[] {
    return this.models.filter(model => model.isAvailable);
  }

  private startCacheCleanup(): void {
    // Clean up expired cache entries every hour
    setInterval(() => {
      const now = Date.now();
      let cleanedCount = 0;

      for (const [key, entry] of this.cache.entries()) {
        if (now - entry.timestamp > entry.ttl) {
          this.cache.delete(key);
          cleanedCount++;
        }
      }

      if (cleanedCount > 0) {
        logger.info(`Cleaned up ${cleanedCount} expired cache entries`, 'ai-router');
      }
    }, 60 * 60 * 1000); // 1 hour
  }
}

// Export singleton instance
export const aiRouter = AIModelRouter.getInstance();

// Convenience functions
export const generateCode = async (prompt: string, language = 'javascript', context?: string) => {
  return aiRouter.processRequest({
    prompt,
    context,
    taskType: 'code_generation',
    language,
    priority: 'medium',
  });
};

export const refactorCode = async (code: string, instructions: string, language = 'javascript') => {
  return aiRouter.processRequest({
    prompt: code,
    context: instructions,
    taskType: 'code_refactoring',
    language,
    priority: 'medium',
  });
};

export const explainCode = async (code: string, language = 'javascript') => {
  return aiRouter.processRequest({
    prompt: code,
    taskType: 'code_explanation',
    language,
    priority: 'low',
  });
};

export const debugCode = async (code: string, error: string, language = 'javascript') => {
  return aiRouter.processRequest({
    prompt: code,
    context: error,
    taskType: 'code_debugging',
    language,
    priority: 'high',
  });
};

export const optimizeCode = async (code: string, language = 'javascript') => {
  return aiRouter.processRequest({
    prompt: code,
    taskType: 'code_optimization',
    language,
    priority: 'medium',
  });
};

export const generateTests = async (code: string, language = 'javascript', testFramework = 'jest') => {
  return aiRouter.processRequest({
    prompt: code,
    context: testFramework,
    taskType: 'test_generation',
    language,
    priority: 'medium',
  });
};
