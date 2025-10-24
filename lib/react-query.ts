/**
 * React Query Configuration
 * Client-side caching and data synchronization
 */

'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { useState } from 'react';

// Create a client
const createQueryClient = () => new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
      retry: (failureCount, error) => {
        // Don't retry on 4xx errors
        if (error instanceof Error && 'status' in error) {
          const status = (error as any).status;
          if (status >= 400 && status < 500) {
            return false;
          }
        }
        return failureCount < 3;
      },
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
    },
    mutations: {
      retry: 1,
    },
  },
});

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => createQueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {process.env.NODE_ENV === 'development' && (
        <ReactQueryDevtools initialIsOpen={false} />
      )}
    </QueryClientProvider>
  );
}

// Query keys for consistent caching
export const queryKeys = {
  // Dashboard
  dashboard: {
    stats: ['dashboard', 'stats'] as const,
    activity: ['dashboard', 'activity'] as const,
  },
  
  // Invoices
  invoices: {
    all: ['invoices'] as const,
    detail: (id: string) => ['invoices', id] as const,
    byStatus: (status: string) => ['invoices', 'status', status] as const,
  },
  
  // Projects
  projects: {
    all: ['projects'] as const,
    detail: (id: string) => ['projects', id] as const,
    byStatus: (status: string) => ['projects', 'status', status] as const,
  },
  
  // User
  user: {
    profile: ['user', 'profile'] as const,
    preferences: ['user', 'preferences'] as const,
  },
  
  // AI
  ai: {
    chat: (sessionId: string) => ['ai', 'chat', sessionId] as const,
    suggestions: ['ai', 'suggestions'] as const,
  },
} as const;
