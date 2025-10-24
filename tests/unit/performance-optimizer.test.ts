import {
  optimizeImage,
  debounce,
  throttle,
  getMemoryUsage,
} from '@/lib/analytics/performance-optimizer';

describe('performance-optimizer', () => {
  describe('optimizeImage', () => {
    it('should generate correct URL with width and height', () => {
      const result = optimizeImage('https://example.com/image.jpg', 800, 600);
      expect(result).toContain('https://example.com/image.jpg');
      expect(result).toContain('w=800');
      expect(result).toContain('h=600');
      expect(result).toContain('q=75');
      expect(result).toContain('f=webp');
    });

    it('should generate correct URL with width only', () => {
      const result = optimizeImage('https://example.com/image.jpg', 400);
      expect(result).toContain('w=400');
      expect(result).not.toContain('h=');
    });

    it('should handle special characters in URL', () => {
      const result = optimizeImage('https://example.com/path with spaces/image.jpg', 300);
      expect(result).toContain('path with spaces');
    });
  });

  describe('debounce', () => {
    jest.useFakeTimers();

    it('should debounce function calls', () => {
      const mockFn = jest.fn();
      const debouncedFn = debounce(mockFn, 100);

      debouncedFn();
      debouncedFn();
      debouncedFn();

      expect(mockFn).not.toHaveBeenCalled();

      jest.advanceTimersByTime(100);
      expect(mockFn).toHaveBeenCalledTimes(1);
    });

    it('should call function with correct arguments', () => {
      const mockFn = jest.fn();
      const debouncedFn = debounce(mockFn, 100);

      debouncedFn('arg1', 'arg2');
      jest.advanceTimersByTime(100);

      expect(mockFn).toHaveBeenCalledWith('arg1', 'arg2');
    });
  });

  describe('throttle', () => {
    jest.useFakeTimers();

    it('should throttle function calls', () => {
      const mockFn = jest.fn();
      const throttledFn = throttle(mockFn, 100);

      throttledFn();
      throttledFn();
      throttledFn();

      expect(mockFn).toHaveBeenCalledTimes(1);

      jest.advanceTimersByTime(100);
      throttledFn();
      expect(mockFn).toHaveBeenCalledTimes(2);
    });
  });

  describe('getMemoryUsage', () => {
    it('should return null in non-browser environment', () => {
      // This test assumes we're running in Node.js environment
      const result = getMemoryUsage();
      expect(result).toBeNull();
    });
  });
});
