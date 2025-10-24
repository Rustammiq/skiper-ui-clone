/**
 * Dynamic import utilities for better code splitting and performance
 * Use these utilities to lazy load components and reduce initial bundle size
 */

import dynamic from 'next/dynamic';
import { ComponentType } from 'react';

// Loading components
const LoadingSpinner = () => (
  <div className="flex items-center justify-center p-4">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
  </div>
);

const LoadingSkeleton = () => (
  <div className="animate-pulse">
    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
  </div>
);

// Chart components with dynamic imports
export const Chart = dynamic(
  () => import('@/components/dashboard/Chart'),
  {
    ssr: false,
    loading: () => <LoadingSkeleton />,
  },
);

export const LineChart = dynamic(
  () => import('recharts').then(mod => ({ default: mod.LineChart })),
  {
    ssr: false,
    loading: () => <LoadingSkeleton />,
  },
);

export const BarChart = dynamic(
  () => import('recharts').then(mod => ({ default: mod.BarChart })),
  {
    ssr: false,
    loading: () => <LoadingSkeleton />,
  },
);

export const PieChart = dynamic(
  () => import('recharts').then(mod => ({ default: mod.PieChart })),
  {
    ssr: false,
    loading: () => <LoadingSkeleton />,
  },
);

// Dashboard components
export const DashboardOverview = dynamic(
  () => import('@/components/dashboard/DashboardOverview'),
  {
    ssr: false,
    loading: () => <LoadingSpinner />,
  },
);

export const InvoiceTable = dynamic(
  () => import('@/components/dashboard/InvoiceTable'),
  {
    ssr: false,
    loading: () => <LoadingSkeleton />,
  },
);

export const ProjectCard = dynamic(
  () => import('@/components/dashboard/ProjectCard'),
  {
    ssr: false,
    loading: () => <LoadingSkeleton />,
  },
);

// Form components
export const InvoiceForm = dynamic(
  () => import('@/components/forms/InvoiceForm'),
  {
    ssr: false,
    loading: () => <LoadingSpinner />,
  },
);

export const ProjectForm = dynamic(
  () => import('@/components/forms/ProjectForm'),
  {
    ssr: false,
    loading: () => <LoadingSpinner />,
  },
);

// AI components
export const AIChat = dynamic(
  () => import('@/components/ai/AIChat'),
  {
    ssr: false,
    loading: () => <LoadingSpinner />,
  },
);

export const ContentGenerator = dynamic(
  () => import('@/components/ai/ContentGenerator'),
  {
    ssr: false,
    loading: () => <LoadingSpinner />,
  },
);

// Heavy UI components
export const DataTable = dynamic(
  () => import('@/components/ui/data-table'),
  {
    ssr: false,
    loading: () => <LoadingSkeleton />,
  },
);

export const Calendar = dynamic(
  () => import('@/components/ui/calendar'),
  {
    ssr: false,
    loading: () => <LoadingSkeleton />,
  },
);

export const RichTextEditor = dynamic(
  () => import('@/components/ui/rich-text-editor'),
  {
    ssr: false,
    loading: () => <LoadingSkeleton />,
  },
);

// Utility function for creating dynamic imports with custom loading
export const createDynamicImport = <T extends ComponentType<any>>(
  importFn: () => Promise<{ default: T }>,
  options: {
    ssr?: boolean;
    loading?: ComponentType;
  } = {},
) => {
  return dynamic(importFn, {
    ssr: false,
    loading: options.loading || LoadingSpinner,
    ...options,
  });
};

// Preload critical components
export const preloadComponents = () => {
  // Preload critical dashboard components
  import('@/components/dashboard/DashboardOverview');
  import('@/components/dashboard/InvoiceTable');

  // Preload common UI components
  import('@/components/ui/button');
  import('@/components/ui/input');
  import('@/components/ui/card');
};
