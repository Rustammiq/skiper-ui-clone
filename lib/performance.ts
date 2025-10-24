/**
 * Performance monitoring utilities
 * Track and optimize application performance metrics
 */

interface PerformanceMetrics {
  pageLoadTime: number;
  firstContentfulPaint: number;
  largestContentfulPaint: number;
  cumulativeLayoutShift: number;
  firstInputDelay: number;
  timeToInteractive: number;
}

interface ComponentMetrics {
  renderTime: number;
  mountTime: number;
  updateTime: number;
}

class PerformanceMonitor {
  private static instance: PerformanceMonitor;
  private metrics: PerformanceMetrics[] = [];
  private componentMetrics: Map<string, ComponentMetrics[]> = new Map();

  private constructor() {
    this.initializeWebVitals();
  }

  public static getInstance(): PerformanceMonitor {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor();
    }
    return PerformanceMonitor.instance;
  }

  private initializeWebVitals(): void {
    if (typeof window === 'undefined') return;

    // Track Core Web Vitals
    this.trackWebVital('CLS', (metric) => {
      this.recordMetric('cumulativeLayoutShift', metric.value);
    });

    this.trackWebVital('FID', (metric) => {
      this.recordMetric('firstInputDelay', metric.value);
    });

    this.trackWebVital('FCP', (metric) => {
      this.recordMetric('firstContentfulPaint', metric.value);
    });

    this.trackWebVital('LCP', (metric) => {
      this.recordMetric('largestContentfulPaint', metric.value);
    });

    this.trackWebVital('TTFB', (metric) => {
      this.recordMetric('timeToInteractive', metric.value);
    });

    // Track page load time
    window.addEventListener('load', () => {
      const loadTime = performance.now();
      this.recordMetric('pageLoadTime', loadTime);
    });
  }

  private trackWebVital(name: string, callback: (metric: any) => void): void {
    if (typeof window === 'undefined') return;

    // Use web-vitals library if available, otherwise fallback to Performance Observer
    try {
      import('web-vitals').then(({ getCLS, getFID, getFCP, getLCP, getTTFB }) => {
        const metrics = { getCLS, getFID, getFCP, getLCP, getTTFB };
        const metricFn = metrics[name as keyof typeof metrics];
        if (metricFn) {
          metricFn(callback);
        }
      }).catch(() => {
        // Fallback to Performance Observer
        this.fallbackWebVitalTracking(name, callback);
      });
    } catch {
      this.fallbackWebVitalTracking(name, callback);
    }
  }

  private fallbackWebVitalTracking(name: string, callback: (metric: any) => void): void {
    if (typeof window === 'undefined') return;

    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.entryType === name.toLowerCase()) {
          callback({ value: entry.startTime });
        }
      }
    });

    observer.observe({ entryTypes: [name.toLowerCase()] });
  }

  private recordMetric(key: keyof PerformanceMetrics, value: number): void {
    const metric: Partial<PerformanceMetrics> = {};
    metric[key] = value;
    this.metrics.push(metric as PerformanceMetrics);
    
    // Send to analytics if available
    this.sendToAnalytics(key, value);
  }

  private sendToAnalytics(metric: string, value: number): void {
    // Send to your analytics service
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'performance_metric', {
        metric_name: metric,
        metric_value: value,
        custom_parameter: 'performance_monitoring'
      });
    }
  }

  // Component performance tracking
  public trackComponentRender(componentName: string, renderTime: number): void {
    if (!this.componentMetrics.has(componentName)) {
      this.componentMetrics.set(componentName, []);
    }

    const metrics = this.componentMetrics.get(componentName)!;
    metrics.push({
      renderTime,
      mountTime: 0,
      updateTime: 0,
    });

    // Keep only last 100 measurements
    if (metrics.length > 100) {
      metrics.shift();
    }
  }

  public trackComponentMount(componentName: string, mountTime: number): void {
    const metrics = this.componentMetrics.get(componentName);
    if (metrics && metrics.length > 0) {
      metrics[metrics.length - 1].mountTime = mountTime;
    }
  }

  public trackComponentUpdate(componentName: string, updateTime: number): void {
    const metrics = this.componentMetrics.get(componentName);
    if (metrics && metrics.length > 0) {
      metrics[metrics.length - 1].updateTime = updateTime;
    }
  }

  // Get performance data
  public getMetrics(): PerformanceMetrics[] {
    return [...this.metrics];
  }

  public getComponentMetrics(componentName: string): ComponentMetrics[] {
    return this.componentMetrics.get(componentName) || [];
  }

  public getAverageRenderTime(componentName: string): number {
    const metrics = this.getComponentMetrics(componentName);
    if (metrics.length === 0) return 0;
    
    const total = metrics.reduce((sum, metric) => sum + metric.renderTime, 0);
    return total / metrics.length;
  }

  // Performance optimization suggestions
  public getOptimizationSuggestions(): string[] {
    const suggestions: string[] = [];
    const latestMetrics = this.metrics[this.metrics.length - 1];

    if (!latestMetrics) return suggestions;

    if (latestMetrics.pageLoadTime > 3000) {
      suggestions.push('Consider implementing code splitting to reduce initial bundle size');
    }

    if (latestMetrics.firstContentfulPaint > 1500) {
      suggestions.push('Optimize critical rendering path and reduce render-blocking resources');
    }

    if (latestMetrics.largestContentfulPaint > 2500) {
      suggestions.push('Optimize images and consider lazy loading for below-the-fold content');
    }

    if (latestMetrics.cumulativeLayoutShift > 0.1) {
      suggestions.push('Add size attributes to images and avoid inserting content above existing content');
    }

    if (latestMetrics.firstInputDelay > 100) {
      suggestions.push('Reduce JavaScript execution time and break up long tasks');
    }

    return suggestions;
  }

  // Clear metrics
  public clearMetrics(): void {
    this.metrics = [];
    this.componentMetrics.clear();
  }
}

// React hook for component performance tracking
export const usePerformanceTracking = (componentName: string) => {
  const monitor = PerformanceMonitor.getInstance();

  const trackRender = (renderTime: number) => {
    monitor.trackComponentRender(componentName, renderTime);
  };

  const trackMount = (mountTime: number) => {
    monitor.trackComponentMount(componentName, mountTime);
  };

  const trackUpdate = (updateTime: number) => {
    monitor.trackComponentUpdate(componentName, updateTime);
  };

  return {
    trackRender,
    trackMount,
    trackUpdate,
    getAverageRenderTime: () => monitor.getAverageRenderTime(componentName),
  };
};

// Export singleton instance
export const performanceMonitor = PerformanceMonitor.getInstance();

// Utility function to measure function execution time
export const measureExecutionTime = async <T>(
  fn: () => T | Promise<T>,
  label?: string
): Promise<T> => {
  const start = performance.now();
  const result = await fn();
  const end = performance.now();
  
  const executionTime = end - start;
  
  if (label) {
    console.log(`${label} took ${executionTime.toFixed(2)}ms`);
  }
  
  return result;
};