export interface Logger {
  info(message: string, category?: string, data?: any): void;
  error(message: string, category?: string, error?: any): void;
  warn(message: string, category?: string, data?: any): void;
  debug(message: string, category?: string, data?: any): void;
}

class ConsoleLogger implements Logger {
  info(message: string, category?: string, data?: any): void {
    console.log(`[${category || 'INFO'}] ${message}`, data || '');
  }

  error(message: string, category?: string, error?: any): void {
    console.error(`[${category || 'ERROR'}] ${message}`, error || '');
  }

  warn(message: string, category?: string, data?: any): void {
    console.warn(`[${category || 'WARN'}] ${message}`, data || '');
  }

  debug(message: string, category?: string, data?: any): void {
    console.debug(`[${category || 'DEBUG'}] ${message}`, data || '');
  }
}

// Create and export a singleton logger instance
export const logger = new ConsoleLogger();

// Export the class for testing or custom implementations
export { ConsoleLogger };
