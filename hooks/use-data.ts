/**
 * Custom Hooks for Data Fetching
 * React Query hooks for consistent data management
 */

'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  getInvoices, 
  getInvoiceById, 
  createInvoice, 
  updateInvoice, 
  deleteInvoice,
  sendInvoice,
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  getDashboardStats,
  getActivityLogs,
  logActivity,
  type Invoice,
  type Project,
  type DashboardStats,
  type ActivityLog
} from '@/lib/server-actions';
import { queryKeys } from '@/lib/react-query';
import { toast } from 'sonner';

// Invoice Hooks
export function useInvoices() {
  return useQuery({
    queryKey: queryKeys.invoices.all,
    queryFn: getInvoices,
  });
}

export function useInvoice(id: string) {
  return useQuery({
    queryKey: queryKeys.invoices.detail(id),
    queryFn: () => getInvoiceById(id),
    enabled: !!id,
  });
}

export function useCreateInvoice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createInvoice,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.invoices.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats });
      toast.success('Invoice created successfully');
    },
    onError: (error) => {
      toast.error('Failed to create invoice');
      console.error('Create invoice error:', error);
    },
  });
}

export function useUpdateInvoice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, formData }: { id: string; formData: FormData }) => 
      updateInvoice(id, formData),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.invoices.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.invoices.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats });
      toast.success('Invoice updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update invoice');
      console.error('Update invoice error:', error);
    },
  });
}

export function useDeleteInvoice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteInvoice,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.invoices.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats });
      toast.success('Invoice deleted successfully');
    },
    onError: (error) => {
      toast.error('Failed to delete invoice');
      console.error('Delete invoice error:', error);
    },
  });
}

export function useSendInvoice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: sendInvoice,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.invoices.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats });
      toast.success('Invoice sent successfully');
    },
    onError: (error) => {
      toast.error('Failed to send invoice');
      console.error('Send invoice error:', error);
    },
  });
}

// Project Hooks
export function useProjects() {
  return useQuery({
    queryKey: queryKeys.projects.all,
    queryFn: getProjects,
  });
}

export function useProject(id: string) {
  return useQuery({
    queryKey: queryKeys.projects.detail(id),
    queryFn: () => getProjectById(id),
    enabled: !!id,
  });
}

export function useCreateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats });
      toast.success('Project created successfully');
    },
    onError: (error) => {
      toast.error('Failed to create project');
      console.error('Create project error:', error);
    },
  });
}

export function useUpdateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, formData }: { id: string; formData: FormData }) => 
      updateProject(id, formData),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats });
      toast.success('Project updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update project');
      console.error('Update project error:', error);
    },
  });
}

export function useDeleteProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats });
      toast.success('Project deleted successfully');
    },
    onError: (error) => {
      toast.error('Failed to delete project');
      console.error('Delete project error:', error);
    },
  });
}

// Dashboard Hooks
export function useDashboardStats() {
  return useQuery({
    queryKey: queryKeys.dashboard.stats,
    queryFn: getDashboardStats,
    refetchInterval: 5 * 60 * 1000, // Refetch every 5 minutes
  });
}

export function useActivityLogs(limit: number = 50) {
  return useQuery({
    queryKey: [...queryKeys.dashboard.activity, limit],
    queryFn: () => getActivityLogs(limit),
    refetchInterval: 30 * 1000, // Refetch every 30 seconds
  });
}

export function useLogActivity() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      action,
      entityType,
      entityId,
      description,
      metadata,
    }: {
      action: string;
      entityType: string;
      entityId: string;
      description: string;
      metadata?: Record<string, any>;
    }) => logActivity(action, entityType, entityId, description, metadata),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.activity });
    },
    onError: (error) => {
      console.error('Log activity error:', error);
    },
  });
}

// Utility Hooks
export function useOptimisticUpdate<T>(
  queryKey: any[],
  updateFn: (oldData: T | undefined, newData: Partial<T>) => T
) {
  const queryClient = useQueryClient();

  return (newData: Partial<T>) => {
    queryClient.setQueryData(queryKey, (oldData: T | undefined) => 
      updateFn(oldData, newData)
    );
  };
}

export function useInvalidateQueries() {
  const queryClient = useQueryClient();

  return {
    invalidateInvoices: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.invoices.all });
    },
    invalidateProjects: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });
    },
    invalidateDashboard: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats });
    },
    invalidateAll: () => {
      queryClient.invalidateQueries();
    },
  };
}

// Prefetching Hooks
export function usePrefetchInvoice() {
  const queryClient = useQueryClient();

  return (id: string) => {
    queryClient.prefetchQuery({
      queryKey: queryKeys.invoices.detail(id),
      queryFn: () => getInvoiceById(id),
    });
  };
}

export function usePrefetchProject() {
  const queryClient = useQueryClient();

  return (id: string) => {
    queryClient.prefetchQuery({
      queryKey: queryKeys.projects.detail(id),
      queryFn: () => getProjectById(id),
    });
  };
}
