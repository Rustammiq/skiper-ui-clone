import { NextRequest, NextResponse } from 'next/server';

// Rate limiting configuration
const rateLimitConfig = {
  '/api/invoices': { requests: 100, window: '15m' },
  '/api/customers': { requests: 200, window: '15m' },
  '/api/ai': { requests: 50, window: '1h' },
  '/api/webhooks': { requests: 1000, window: '1h' },
  '/api/auth': { requests: 20, window: '15m' },
  default: { requests: 1000, window: '1h' },
};

// In-memory store for rate limiting (in production, use Redis)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

export function rateLimit(request: NextRequest): NextResponse | null {
  const ip = request.ip || request.headers.get('x-forwarded-for') || 'unknown';
  const path = request.nextUrl.pathname;

  // Find matching rate limit config
  let config = rateLimitConfig.default;
  for (const [pattern, limit] of Object.entries(rateLimitConfig)) {
    if (pattern !== 'default' && path.startsWith(pattern)) {
      config = limit;
      break;
    }
  }

  const key = `${ip}:${path}`;
  const now = Date.now();
  const windowMs = parseWindow(config.window);

  // Get or create rate limit entry
  let entry = rateLimitStore.get(key);
  if (!entry || now > entry.resetTime) {
    entry = { count: 0, resetTime: now + windowMs };
    rateLimitStore.set(key, entry);
  }

  // Increment count
  entry.count++;

  // Check if limit exceeded
  if (entry.count > config.requests) {
    return NextResponse.json(
      { error: 'Rate limit exceeded', retryAfter: Math.ceil((entry.resetTime - now) / 1000) },
      {
        status: 429,
        headers: {
          'Retry-After': Math.ceil((entry.resetTime - now) / 1000).toString(),
          'X-RateLimit-Limit': config.requests.toString(),
          'X-RateLimit-Remaining': Math.max(0, config.requests - entry.count).toString(),
          'X-RateLimit-Reset': Math.ceil(entry.resetTime / 1000).toString(),
        },
      },
    );
  }

  // Add rate limit headers
  const response = NextResponse.next();
  response.headers.set('X-RateLimit-Limit', config.requests.toString());
  response.headers.set('X-RateLimit-Remaining', Math.max(0, config.requests - entry.count).toString());
  response.headers.set('X-RateLimit-Reset', Math.ceil(entry.resetTime / 1000).toString());

  return null;
}

function parseWindow(window: string): number {
  const match = window.match(/^(\d+)([smhd])$/);
  if (!match) {return 60000;} // Default 1 minute

  const value = parseInt(match[1]);
  const unit = match[2];

  switch (unit) {
    case 's': return value * 1000;
    case 'm': return value * 60 * 1000;
    case 'h': return value * 60 * 60 * 1000;
    case 'd': return value * 24 * 60 * 60 * 1000;
    default: return 60000;
  }
}

// Cleanup old entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of rateLimitStore.entries()) {
    if (now > entry.resetTime) {
      rateLimitStore.delete(key);
    }
  }
}, 5 * 60 * 1000);
