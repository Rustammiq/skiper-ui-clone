"use client";
import { useState } from 'react';
import DashboardCard from "../components/DashboardCard";
import { FileText, Euro, CheckCircle, Clock, AlertTriangle, Send, Plus, Search } from 'lucide-react';

export default function FacturatiePage() {
  const [searchTerm, setSearchTerm] = useState('');

  // Mock data voor facturen
  const mockInvoices = [
    {
      id: 'F20250001',
      customer: 'Jan de Vries',
      amount: 1250.00,
      status: 'paid',
      createdDate: '2025-01-10',
      dueDate: '2025-01-15',
      paidDate: '2025-01-10'
    },
    {
      id: 'F20250002',
      customer: 'Piet Bakker',
      amount: 3000.00,
      status: 'paid',
      createdDate: '2025-01-15',
      dueDate: '2025-01-20',
      paidDate: '2025-01-18'
    },
    {
      id: 'F20250003',
      customer: 'Lisa Jansen',
      amount: 850.00,
      status: 'pending',
      createdDate: '2025-01-20',
      dueDate: '2025-01-25',
      paidDate: null
    },
    {
      id: 'F20250004',
      customer: 'Marco van der Berg',
      amount: 2100.00,
      status: 'overdue',
      createdDate: '2025-01-05',
      dueDate: '2025-01-10',
      paidDate: null
    }
  ];

  const stats = {
    total: 4,
    paid: 2,
    pending: 1,
    overdue: 1,
    totalAmount: 7200,
    paidAmount: 4250,
    pendingAmount: 2950
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid':
        return <CheckCircle className="h-4 w-4 text-green-400" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-400" />;
      case 'overdue':
        return <AlertTriangle className="h-4 w-4 text-red-400" />;
      default:
        return <FileText className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'overdue':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'paid':
        return 'Betaald';
      case 'pending':
        return 'Openstaand';
      case 'overdue':
        return 'Vervallen';
      default:
        return 'Onbekend';
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div className="flex-1 min-w-0">
          <h1 className="text-3xl font-bold text-white mb-2">
            Facturatie Overzicht
          </h1>
          <p className="text-white/70 text-lg">
            Beheer je facturen en betalingen
          </p>
        </div>

        <div className="flex items-center gap-3 flex-1 sm:flex-none">
          <div className="relative flex-1 min-w-0 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/60" />
            <input
              type="text"
              placeholder="Zoek facturen..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-white/20 rounded-lg bg-white/10 backdrop-blur-xl text-white placeholder-white/60 focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
            />
          </div>

          <button className="bg-orange-600 hover:bg-orange-700 text-white inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Nieuwe Factuur</span>
            <span className="sm:hidden">Nieuw</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <DashboardCard
          title="Totaal Facturen"
          value={stats.total}
          growth="15%"
          icon={<FileText className="h-5 w-5" />}
          description="Alle facturen"
        />
        <DashboardCard
          title="Betaald"
          value={stats.paid}
          growth="25%"
          icon={<CheckCircle className="h-5 w-5" />}
          description="Succesvol betaald"
        />
        <DashboardCard
          title="Openstaand"
          value={stats.pending}
          growth="5%"
          icon={<Clock className="h-5 w-5" />}
          description="Wachtend op betaling"
        />
        <DashboardCard
          title="Vervallen"
          value={stats.overdue}
          growth="-10%"
          icon={<AlertTriangle className="h-5 w-5" />}
          description="Te laat betaald"
          trend="down"
        />
      </div>

      {/* Financial Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <DashboardCard
          title="Totale Waarde"
          value={`€${stats.totalAmount.toLocaleString()}`}
          growth="18%"
          icon={<Euro className="h-5 w-5" />}
          description="Alle facturen"
        />
        <DashboardCard
          title="Ontvangen"
          value={`€${stats.paidAmount.toLocaleString()}`}
          growth="22%"
          icon={<CheckCircle className="h-5 w-5" />}
          description="Betaalde facturen"
        />
        <DashboardCard
          title="Openstaand"
          value={`€${stats.pendingAmount.toLocaleString()}`}
          growth="8%"
          icon={<Clock className="h-5 w-5" />}
          description="Nog te ontvangen"
        />
      </div>

      {/* Invoices Table */}
      <div className="bg-gray-900/50 backdrop-blur-xl rounded-lg border border-gray-700/50 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-700/50">
          <h3 className="text-lg font-semibold text-white">
            Facturen Lijst ({mockInvoices.length})
          </h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-800/80">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-white/80 uppercase tracking-wider">
                  Factuur #
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-white/80 uppercase tracking-wider">
                  Klant
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-white/80 uppercase tracking-wider">
                  Bedrag
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-white/80 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-white/80 uppercase tracking-wider">
                  Vervaldatum
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-white/80 uppercase tracking-wider">
                  Acties
                </th>
              </tr>
            </thead>
            <tbody className="bg-gray-900/30 divide-y divide-gray-700/50">
              {mockInvoices.map((invoice) => (
                <tr key={invoice.id} className="hover:bg-gray-800/30 cursor-pointer">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-white">
                    {invoice.id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                    {invoice.customer}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                    {new Intl.NumberFormat('nl-NL', {
                      style: 'currency',
                      currency: 'EUR'
                    }).format(invoice.amount)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(invoice.status)}`}>
                      {getStatusIcon(invoice.status)}
                      <span className="ml-1">{getStatusText(invoice.status)}</span>
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-white/80">
                    {new Date(invoice.dueDate).toLocaleDateString('nl-NL')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                    <button className="text-orange-400 hover:text-orange-300 transition-colors">
                      <Send className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}