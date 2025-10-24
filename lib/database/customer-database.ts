// lib/database/customer-database.ts

import { logger } from '../../utils/helpers/logger';

export interface Customer {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  company?: string;
  address?: {
    street: string;
    city: string;
    postalCode: string;
    country: string;
  };
  preferences: {
    communicationMethod: 'email' | 'phone' | 'whatsapp';
    language: 'nl' | 'en' | 'de' | 'fr';
    timezone: string;
  };
  tags: string[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
  lastContactAt?: string;
  totalQuotes: number;
  totalValue: number;
  status: 'active' | 'inactive' | 'prospect' | 'customer' | 'vip';
}

export interface CustomerSearchFilters {
  name?: string;
  email?: string;
  company?: string;
  status?: string;
  tags?: string[];
  createdAfter?: string;
  createdBefore?: string;
  minTotalValue?: number;
  maxTotalValue?: number;
}

export class CustomerDatabaseService {
  private customers: Customer[] = [];

  constructor() {
    this.initializeSampleData();
  }

  private initializeSampleData() {
    this.customers = [
      {
        id: 'cust-001',
        name: 'Jan de Vries',
        email: 'jan@example.com',
        phone: '+31 6 12345678',
        company: 'Vries BV',
        address: {
          street: 'Hoofdstraat 123',
          city: 'Amsterdam',
          postalCode: '1012 AB',
          country: 'Nederland'
        },
        preferences: {
          communicationMethod: 'email',
          language: 'nl',
          timezone: 'Europe/Amsterdam'
        },
        tags: ['website', 'seo', 'responsive'],
        notes: 'Interesse in moderne website met e-commerce functionaliteit',
        createdAt: new Date('2024-01-15').toISOString(),
        updatedAt: new Date().toISOString(),
        lastContactAt: new Date('2024-10-20').toISOString(),
        totalQuotes: 3,
        totalValue: 4500,
        status: 'customer'
      },
      {
        id: 'cust-002',
        name: 'Maria Garcia',
        email: 'maria@techcorp.nl',
        phone: '+31 6 87654321',
        company: 'TechCorp Solutions',
        address: {
          street: 'Innovation Lane 45',
          city: 'Rotterdam',
          postalCode: '3011 AA',
          country: 'Nederland'
        },
        preferences: {
          communicationMethod: 'whatsapp',
          language: 'en',
          timezone: 'Europe/Amsterdam'
        },
        tags: ['mobile-app', 'api', 'consulting'],
        notes: 'Looking for mobile app development with backend integration',
        createdAt: new Date('2024-03-10').toISOString(),
        updatedAt: new Date().toISOString(),
        lastContactAt: new Date('2024-10-18').toISOString(),
        totalQuotes: 2,
        totalValue: 8500,
        status: 'vip'
      },
      {
        id: 'cust-003',
        name: 'Piet Bakker',
        email: 'piet@bakkerij.nl',
        phone: '+31 6 11223344',
        company: 'Bakkerij Bakker',
        preferences: {
          communicationMethod: 'phone',
          language: 'nl',
          timezone: 'Europe/Amsterdam'
        },
        tags: ['website', 'local-business'],
        notes: 'Lokale bakkerij die online wil gaan',
        createdAt: new Date('2024-09-01').toISOString(),
        updatedAt: new Date().toISOString(),
        totalQuotes: 1,
        totalValue: 1200,
        status: 'prospect'
      }
    ];
  }

  async getCustomers(filters?: CustomerSearchFilters): Promise<Customer[]> {
    let filteredCustomers = [...this.customers];

    if (filters) {
      if (filters.name) {
        filteredCustomers = filteredCustomers.filter(customer =>
          customer.name.toLowerCase().includes(filters.name!.toLowerCase())
        );
      }

      if (filters.email) {
        filteredCustomers = filteredCustomers.filter(customer =>
          customer.email?.toLowerCase().includes(filters.email!.toLowerCase())
        );
      }

      if (filters.company) {
        filteredCustomers = filteredCustomers.filter(customer =>
          customer.company?.toLowerCase().includes(filters.company!.toLowerCase())
        );
      }

      if (filters.status) {
        filteredCustomers = filteredCustomers.filter(customer =>
          customer.status === filters.status
        );
      }

      if (filters.tags && filters.tags.length > 0) {
        filteredCustomers = filteredCustomers.filter(customer =>
          filters.tags!.some(tag => customer.tags.includes(tag))
        );
      }

      if (filters.minTotalValue) {
        filteredCustomers = filteredCustomers.filter(customer =>
          customer.totalValue >= filters.minTotalValue!
        );
      }

      if (filters.maxTotalValue) {
        filteredCustomers = filteredCustomers.filter(customer =>
          customer.totalValue <= filters.maxTotalValue!
        );
      }

      if (filters.createdAfter) {
        filteredCustomers = filteredCustomers.filter(customer =>
          new Date(customer.createdAt) >= new Date(filters.createdAfter!)
        );
      }

      if (filters.createdBefore) {
        filteredCustomers = filteredCustomers.filter(customer =>
          new Date(customer.createdAt) <= new Date(filters.createdBefore!)
        );
      }
    }

    return filteredCustomers;
  }

  async getCustomerById(id: string): Promise<Customer | null> {
    return this.customers.find(customer => customer.id === id) || null;
  }

  async createCustomer(customerData: Omit<Customer, 'id' | 'createdAt' | 'updatedAt' | 'totalQuotes' | 'totalValue'>): Promise<Customer> {
    const newCustomer: Customer = {
      ...customerData,
      id: `cust-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      totalQuotes: 0,
      totalValue: 0
    };

    this.customers.push(newCustomer);
    
    logger.info('Customer created', 'customer-database', {
      customerId: newCustomer.id,
      customerName: newCustomer.name,
      customerEmail: newCustomer.email
    });

    return newCustomer;
  }

  async updateCustomer(id: string, updates: Partial<Customer>): Promise<Customer | null> {
    const index = this.customers.findIndex(customer => customer.id === id);
    if (index === -1) return null;

    this.customers[index] = {
      ...this.customers[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };

    logger.info('Customer updated', 'customer-database', {
      customerId: id,
      updates: Object.keys(updates)
    });

    return this.customers[index];
  }

  async deleteCustomer(id: string): Promise<boolean> {
    const initialLength = this.customers.length;
    this.customers = this.customers.filter(customer => customer.id !== id);
    
    const deleted = this.customers.length < initialLength;
    
    if (deleted) {
      logger.info('Customer deleted', 'customer-database', { customerId: id });
    }

    return deleted;
  }

  async addQuoteToCustomer(customerId: string, quoteValue: number): Promise<boolean> {
    const customer = await this.getCustomerById(customerId);
    if (!customer) return false;

    customer.totalQuotes += 1;
    customer.totalValue += quoteValue;
    customer.lastContactAt = new Date().toISOString();
    customer.updatedAt = new Date().toISOString();

    logger.info('Quote added to customer', 'customer-database', {
      customerId,
      quoteValue,
      newTotalValue: customer.totalValue
    });

    return true;
  }

  async searchCustomers(query: string): Promise<Customer[]> {
    const lowercaseQuery = query.toLowerCase();
    
    return this.customers.filter(customer =>
      customer.name.toLowerCase().includes(lowercaseQuery) ||
      customer.email?.toLowerCase().includes(lowercaseQuery) ||
      customer.company?.toLowerCase().includes(lowercaseQuery) ||
      customer.tags.some(tag => tag.toLowerCase().includes(lowercaseQuery))
    );
  }

  async getCustomerStats(): Promise<{
    total: number;
    byStatus: Record<string, number>;
    byCommunicationMethod: Record<string, number>;
    averageValue: number;
    topCustomers: Customer[];
  }> {
    const byStatus = this.customers.reduce((acc, customer) => {
      acc[customer.status] = (acc[customer.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const byCommunicationMethod = this.customers.reduce((acc, customer) => {
      acc[customer.preferences.communicationMethod] = (acc[customer.preferences.communicationMethod] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const totalValue = this.customers.reduce((sum, customer) => sum + customer.totalValue, 0);
    const averageValue = this.customers.length > 0 ? totalValue / this.customers.length : 0;

    const topCustomers = [...this.customers]
      .sort((a, b) => b.totalValue - a.totalValue)
      .slice(0, 5);

    return {
      total: this.customers.length,
      byStatus,
      byCommunicationMethod,
      averageValue,
      topCustomers
    };
  }

  async getRecentCustomers(limit: number = 10): Promise<Customer[]> {
    return [...this.customers]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, limit);
  }

  async getCustomersByTag(tag: string): Promise<Customer[]> {
    return this.customers.filter(customer => customer.tags.includes(tag));
  }

  async addTagToCustomer(customerId: string, tag: string): Promise<boolean> {
    const customer = await this.getCustomerById(customerId);
    if (!customer) return false;

    if (!customer.tags.includes(tag)) {
      customer.tags.push(tag);
      customer.updatedAt = new Date().toISOString();
    }

    return true;
  }

  async removeTagFromCustomer(customerId: string, tag: string): Promise<boolean> {
    const customer = await this.getCustomerById(customerId);
    if (!customer) return false;

    customer.tags = customer.tags.filter(t => t !== tag);
    customer.updatedAt = new Date().toISOString();

    return true;
  }
}

export const customerDatabaseService = new CustomerDatabaseService();
