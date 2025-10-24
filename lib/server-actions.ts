/**
 * Server Actions for Dynamic Data Loading
 * Replace mock data with real Supabase queries
 */

'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { logger } from '@/lib/logger';

// Types
export interface Invoice {
  id: string;
  user_id: string;
  client_name: string;
  client_email: string;
  amount: number;
  currency: string;
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';
  due_date: string;
  created_at: string;
  updated_at: string;
  description?: string;
  items?: InvoiceItem[];
}

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
}

export interface Project {
  id: string;
  user_id: string;
  name: string;
  description: string;
  status: 'planning' | 'active' | 'completed' | 'on_hold' | 'cancelled';
  start_date: string;
  end_date?: string;
  budget?: number;
  created_at: string;
  updated_at: string;
  client_id?: string;
  team_members?: string[];
}

export interface DashboardStats {
  totalInvoices: number;
  totalRevenue: number;
  pendingInvoices: number;
  overdueInvoices: number;
  activeProjects: number;
  completedProjects: number;
  monthlyRevenue: number;
  growthRate: number;
}

export interface ActivityLog {
  id: string;
  user_id: string;
  action: string;
  entity_type: string;
  entity_id: string;
  description: string;
  metadata?: Record<string, any>;
  created_at: string;
}

// Invoice Actions
export async function getInvoices(): Promise<Invoice[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('invoices')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      logger.error('Failed to fetch invoices', 'server-actions', error);
      throw new Error('Failed to fetch invoices');
    }

    return data || [];
  } catch (error) {
    logger.error('Error in getInvoices', 'server-actions', error);
    return [];
  }
}

export async function getInvoiceById(id: string): Promise<Invoice | null> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('invoices')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      logger.error(`Failed to fetch invoice ${id}`, 'server-actions', error);
      return null;
    }

    return data;
  } catch (error) {
    logger.error(`Error in getInvoiceById ${id}`, 'server-actions', error);
    return null;
  }
}

export async function createInvoice(formData: FormData): Promise<void> {
  try {
    const supabase = await createClient();
    
    const invoiceData = {
      client_name: formData.get('client_name') as string,
      client_email: formData.get('client_email') as string,
      amount: parseFloat(formData.get('amount') as string),
      currency: formData.get('currency') as string || 'USD',
      due_date: formData.get('due_date') as string,
      description: formData.get('description') as string,
      status: 'draft' as const,
    };

    const { error } = await supabase
      .from('invoices')
      .insert([invoiceData]);

    if (error) {
      logger.error('Failed to create invoice', 'server-actions', error);
      throw new Error('Failed to create invoice');
    }

    revalidatePath('/dashboard/invoices');
  } catch (error) {
    logger.error('Error in createInvoice', 'server-actions', error);
    throw error;
  }
}

export async function updateInvoice(id: string, formData: FormData): Promise<void> {
  try {
    const supabase = await createClient();
    
    const updateData = {
      client_name: formData.get('client_name') as string,
      client_email: formData.get('client_email') as string,
      amount: parseFloat(formData.get('amount') as string),
      currency: formData.get('currency') as string,
      due_date: formData.get('due_date') as string,
      description: formData.get('description') as string,
      status: formData.get('status') as string,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from('invoices')
      .update(updateData)
      .eq('id', id);

    if (error) {
      logger.error(`Failed to update invoice ${id}`, 'server-actions', error);
      throw new Error('Failed to update invoice');
    }

    revalidatePath('/dashboard/invoices');
    revalidatePath(`/dashboard/invoices/${id}`);
  } catch (error) {
    logger.error(`Error in updateInvoice ${id}`, 'server-actions', error);
    throw error;
  }
}

export async function deleteInvoice(id: string): Promise<void> {
  try {
    const supabase = await createClient();
    
    const { error } = await supabase
      .from('invoices')
      .delete()
      .eq('id', id);

    if (error) {
      logger.error(`Failed to delete invoice ${id}`, 'server-actions', error);
      throw new Error('Failed to delete invoice');
    }

    revalidatePath('/dashboard/invoices');
  } catch (error) {
    logger.error(`Error in deleteInvoice ${id}`, 'server-actions', error);
    throw error;
  }
}

export async function sendInvoice(id: string): Promise<void> {
  try {
    const supabase = await createClient();
    
    const { error } = await supabase
      .from('invoices')
      .update({ 
        status: 'sent',
        updated_at: new Date().toISOString()
      })
      .eq('id', id);

    if (error) {
      logger.error(`Failed to send invoice ${id}`, 'server-actions', error);
      throw new Error('Failed to send invoice');
    }

    // TODO: Send email notification
    logger.info(`Invoice ${id} sent successfully`, 'server-actions');

    revalidatePath('/dashboard/invoices');
    revalidatePath(`/dashboard/invoices/${id}`);
  } catch (error) {
    logger.error(`Error in sendInvoice ${id}`, 'server-actions', error);
    throw error;
  }
}

// Project Actions
export async function getProjects(): Promise<Project[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      logger.error('Failed to fetch projects', 'server-actions', error);
      throw new Error('Failed to fetch projects');
    }

    return data || [];
  } catch (error) {
    logger.error('Error in getProjects', 'server-actions', error);
    return [];
  }
}

export async function getProjectById(id: string): Promise<Project | null> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      logger.error(`Failed to fetch project ${id}`, 'server-actions', error);
      return null;
    }

    return data;
  } catch (error) {
    logger.error(`Error in getProjectById ${id}`, 'server-actions', error);
    return null;
  }
}

export async function createProject(formData: FormData): Promise<void> {
  try {
    const supabase = await createClient();
    
    const projectData = {
      name: formData.get('name') as string,
      description: formData.get('description') as string,
      status: 'planning' as const,
      start_date: formData.get('start_date') as string,
      end_date: formData.get('end_date') as string || null,
      budget: formData.get('budget') ? parseFloat(formData.get('budget') as string) : null,
    };

    const { error } = await supabase
      .from('projects')
      .insert([projectData]);

    if (error) {
      logger.error('Failed to create project', 'server-actions', error);
      throw new Error('Failed to create project');
    }

    revalidatePath('/dashboard/projects');
  } catch (error) {
    logger.error('Error in createProject', 'server-actions', error);
    throw error;
  }
}

export async function updateProject(id: string, formData: FormData): Promise<void> {
  try {
    const supabase = await createClient();
    
    const updateData = {
      name: formData.get('name') as string,
      description: formData.get('description') as string,
      status: formData.get('status') as string,
      start_date: formData.get('start_date') as string,
      end_date: formData.get('end_date') as string || null,
      budget: formData.get('budget') ? parseFloat(formData.get('budget') as string) : null,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from('projects')
      .update(updateData)
      .eq('id', id);

    if (error) {
      logger.error(`Failed to update project ${id}`, 'server-actions', error);
      throw new Error('Failed to update project');
    }

    revalidatePath('/dashboard/projects');
    revalidatePath(`/dashboard/projects/${id}`);
  } catch (error) {
    logger.error(`Error in updateProject ${id}`, 'server-actions', error);
    throw error;
  }
}

export async function deleteProject(id: string): Promise<void> {
  try {
    const supabase = await createClient();
    
    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', id);

    if (error) {
      logger.error(`Failed to delete project ${id}`, 'server-actions', error);
      throw new Error('Failed to delete project');
    }

    revalidatePath('/dashboard/projects');
  } catch (error) {
    logger.error(`Error in deleteProject ${id}`, 'server-actions', error);
    throw error;
  }
}

// Dashboard Stats
export async function getDashboardStats(): Promise<DashboardStats> {
  try {
    const supabase = await createClient();
    
    // Get invoice stats
    const { data: invoices, error: invoiceError } = await supabase
      .from('invoices')
      .select('amount, status, created_at');

    if (invoiceError) {
      logger.error('Failed to fetch invoice stats', 'server-actions', invoiceError);
      throw new Error('Failed to fetch invoice stats');
    }

    // Get project stats
    const { data: projects, error: projectError } = await supabase
      .from('projects')
      .select('status');

    if (projectError) {
      logger.error('Failed to fetch project stats', 'server-actions', projectError);
      throw new Error('Failed to fetch project stats');
    }

    // Calculate stats
    const totalInvoices = invoices?.length || 0;
    const totalRevenue = invoices
      ?.filter(inv => inv.status === 'paid')
      ?.reduce((sum, inv) => sum + inv.amount, 0) || 0;
    
    const pendingInvoices = invoices?.filter(inv => inv.status === 'sent').length || 0;
    const overdueInvoices = invoices?.filter(inv => {
      if (inv.status !== 'sent') return false;
      const dueDate = new Date(inv.created_at);
      const now = new Date();
      return dueDate < now;
    }).length || 0;

    const activeProjects = projects?.filter(proj => proj.status === 'active').length || 0;
    const completedProjects = projects?.filter(proj => proj.status === 'completed').length || 0;

    // Calculate monthly revenue
    const currentMonth = new Date().getMonth();
    const monthlyRevenue = invoices
      ?.filter(inv => {
        if (inv.status !== 'paid') return false;
        const invoiceDate = new Date(inv.created_at);
        return invoiceDate.getMonth() === currentMonth;
      })
      ?.reduce((sum, inv) => sum + inv.amount, 0) || 0;

    // Calculate growth rate (simplified)
    const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
    const lastMonthRevenue = invoices
      ?.filter(inv => {
        if (inv.status !== 'paid') return false;
        const invoiceDate = new Date(inv.created_at);
        return invoiceDate.getMonth() === lastMonth;
      })
      ?.reduce((sum, inv) => sum + inv.amount, 0) || 0;

    const growthRate = lastMonthRevenue > 0 
      ? ((monthlyRevenue - lastMonthRevenue) / lastMonthRevenue) * 100 
      : 0;

    return {
      totalInvoices,
      totalRevenue,
      pendingInvoices,
      overdueInvoices,
      activeProjects,
      completedProjects,
      monthlyRevenue,
      growthRate: Math.round(growthRate * 100) / 100,
    };
  } catch (error) {
    logger.error('Error in getDashboardStats', 'server-actions', error);
    return {
      totalInvoices: 0,
      totalRevenue: 0,
      pendingInvoices: 0,
      overdueInvoices: 0,
      activeProjects: 0,
      completedProjects: 0,
      monthlyRevenue: 0,
      growthRate: 0,
    };
  }
}

// Activity Logs
export async function getActivityLogs(limit: number = 50): Promise<ActivityLog[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('activity_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      logger.error('Failed to fetch activity logs', 'server-actions', error);
      throw new Error('Failed to fetch activity logs');
    }

    return data || [];
  } catch (error) {
    logger.error('Error in getActivityLogs', 'server-actions', error);
    return [];
  }
}

export async function logActivity(
  action: string,
  entityType: string,
  entityId: string,
  description: string,
  metadata?: Record<string, any>
): Promise<void> {
  try {
    const supabase = await createClient();
    
    const { error } = await supabase
      .from('activity_logs')
      .insert([{
        action,
        entity_type: entityType,
        entity_id: entityId,
        description,
        metadata,
      }]);

    if (error) {
      logger.error('Failed to log activity', 'server-actions', error);
      throw new Error('Failed to log activity');
    }
  } catch (error) {
    logger.error('Error in logActivity', 'server-actions', error);
    throw error;
  }
}
