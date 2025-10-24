
export interface NavItem {
  title: string;
  href: string;
  icon: React.ReactNode;
  disabled?: boolean;
}

export interface Contact {
  id: string;
  name: string;
  email: string;
  avatar: string;
}

export interface Customer {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  company?: string;
  address?: string;
  city?: string;
  postal_code?: string;
  country?: string;
  status?: 'active' | 'inactive' | 'prospect';
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

export interface ApiResponse<T> {
  data: T;
  error?: string;
  success: boolean;
}

export interface Quote {
  id: string;
  customerName: string;
  amount: number;
  status: 'draft' | 'sent' | 'accepted' | 'rejected';
  date: string;
}

export interface InvoiceItem {
  id?: string;
  name?: string;
  description: string;
  quantity: number;
  price: number;
  total: number;
}

export interface Invoice {
  id: string;
  invoiceNumber?: string;
  customerName?: string;
  customerEmail?: string;
  client?: string;
  description?: string;
  amount: number;
  total?: number;
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled' | 'pending';
  dueDate?: string;
  createdAt?: string;
  updatedAt?: string;
  items?: InvoiceItem[];
  notes?: string;
  taxRate?: number;
  subtotal?: number;
  taxAmount?: number;
}
