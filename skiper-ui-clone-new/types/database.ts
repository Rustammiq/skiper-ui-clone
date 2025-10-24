export interface User {
  id: string
  email: string
  name?: string
  created_at: string
  updated_at: string
}

export interface Customer {
  id: string
  user_id: string
  name: string
  email?: string
  phone?: string
  company?: string
  address?: string
  city?: string
  postal_code?: string
  country: string
  status: 'active' | 'inactive' | 'prospect'
  notes?: string
  created_at: string
  updated_at: string
}

export interface Quote {
  id: string
  user_id: string
  customer_id: string
  quote_number: string
  title: string
  description?: string
  amount: number
  status: 'draft' | 'sent' | 'accepted' | 'rejected' | 'expired'
  due_date?: string
  created_at: string
  updated_at: string
  customer?: Customer
}

export interface Invoice {
  id: string
  user_id: string
  customer_id: string
  invoice_number: string
  description?: string
  amount: number
  status: 'draft' | 'pending' | 'paid' | 'overdue'
  due_date?: string
  paid_at?: string
  stripe_payment_intent_id?: string
  created_at: string
  updated_at: string
  customer?: Customer
}

export interface Database {
  public: {
    Tables: {
      users: {
        Row: User
        Insert: Omit<User, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<User, 'id' | 'created_at' | 'updated_at'>>
      }
      customers: {
        Row: Customer
        Insert: Omit<Customer, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Customer, 'id' | 'created_at' | 'updated_at'>>
      }
      quotes: {
        Row: Quote
        Insert: Omit<Quote, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Quote, 'id' | 'created_at' | 'updated_at'>>
      }
      invoices: {
        Row: Invoice
        Insert: Omit<Invoice, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Invoice, 'id' | 'created_at' | 'updated_at'>>
      }
    }
  }
}
