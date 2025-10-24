"use client";
import { useState } from 'react';
import { useTheme } from '../../../contexts/ThemeContext';
import DashboardCard from "../components/DashboardCard";
import { 
  FileText, Euro, Target, Clock, Users, Zap, Download, Filter, Search, 
  Plus, ChevronDown, ExternalLink, Loader2, BarChart3, TrendingUp 
} from 'lucide-react';
import Link from "next/link";

export default function OffertesPage() {
  const { theme } = useTheme();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Mock data voor offertes
  const mockOffers = [
    {
      id: 'Q20250001',
      title: 'Website redesign',
      client: 'Jan de Vries',
      amount: 2500.00,
      status: 'sent',
      createdDate: '2025-01-20',
      dueDate: '2025-02-15'
    },
    {
      id: 'Q20250002',
      title: 'Marketing campagne',
      client: 'Maria van der Berg',
      amount: 1800.00,
      status: 'draft',
      createdDate: '2025-01-22',
      dueDate: '2025-02-20'
    },
    {
      id: 'Q20250003',
      title: 'E-commerce platform',
      client: 'Piet Bakker',
      amount: 8500.00,
      status: 'accepted',
      createdDate: '2025-01-15',
      dueDate: '2025-03-01'
    }
  ];

  const stats = {
    total: 12,
    accepted: 8,
    sent: 3,
    draft: 1,
    avgValue: 4250,
    acceptanceRate: 67
  };

  return (
    <div className="min-h-screen space-y-8 p-6 bg-black">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div className="flex-1 min-w-0">
          <h1 className="text-4xl font-bold text-white mb-2">
            Offertes Overzicht
          </h1>
          <p className="text-white/70 text-lg">
            Beheer, analyseer en optimaliseer je prijsvoorstellen
          </p>
        </div>

        <div className="flex items-center gap-3 flex-1 sm:flex-none">
          <div className="relative flex-1 min-w-0 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/60" />
            <input
              type="text"
              placeholder="Zoek offertes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl text-white placeholder-white/60 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
          </div>

          <button className="bg-orange-600 hover:bg-orange-700 text-white inline-flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all shadow-lg hover:shadow-xl hover:shadow-orange-500/20">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Nieuwe Offerte</span>
            <span className="sm:hidden">Nieuw</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <DashboardCard
          title="Totaal Offertes"
          value={stats.total}
          growth="15%"
          icon={<FileText className="h-5 w-5" />}
          description="Alle offertes dit jaar"
        />
        <DashboardCard
          title="Geaccepteerd"
          value={stats.accepted}
          growth="22%"
          icon={<Target className="h-5 w-5" />}
          description="Succesvolle conversies"
        />
        <DashboardCard
          title="Verzonden"
          value={stats.sent}
          growth="8%"
          icon={<Clock className="h-5 w-5" />}
          description="Deze maand verzonden"
        />
        <DashboardCard
          title="Concepten"
          value={stats.draft}
          growth="-5%"
          icon={<FileText className="h-5 w-5" />}
          description="Nog te voltooien"
        />
        <DashboardCard
          title="Gem. Waarde"
          value={`€${stats.avgValue.toLocaleString()}`}
          growth="12%"
          icon={<Euro className="h-5 w-5" />}
          description="Gemiddelde offerte"
        />
        <DashboardCard
          title="Acceptatie Ratio"
          value={`${stats.acceptanceRate}%`}
          growth="8%"
          icon={<Target className="h-5 w-5" />}
          description="Conversiepercentage"
        />
      </div>

      {/* Offers Table */}
      <div className="bg-white/10 dark:bg-gray-800/20 backdrop-blur-xl rounded-2xl border border-white/20 dark:border-gray-700/50 overflow-hidden shadow-xl">
        <div className="px-6 py-4 border-b border-white/10 dark:border-gray-700/50">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
            Offertes Lijst ({mockOffers.length})
          </h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-white/5">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-white/80 uppercase tracking-wider">
                  ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-white/80 uppercase tracking-wider">
                  Offerte
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-white/80 uppercase tracking-wider">
                  Bedrag
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-white/80 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-white/80 uppercase tracking-wider">
                  Aangemaakt
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-white/80 uppercase tracking-wider">
                  Vervaldatum
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {mockOffers.map((offer) => (
                <tr key={offer.id} className="hover:bg-white/5 cursor-pointer transition-all duration-300 group">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-white/90 group-hover:text-white transition-colors">
                    {offer.id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="space-y-1">
                      <div className="text-sm font-medium text-white group-hover:text-blue-300 transition-colors">
                        {offer.title}
                      </div>
                      <div className="text-sm text-white/60">
                        {offer.client}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-white group-hover:text-green-300 transition-colors">
                    {new Intl.NumberFormat('nl-NL', {
                      style: 'currency',
                      currency: 'EUR'
                    }).format(offer.amount)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                      offer.status === 'accepted' 
                        ? 'bg-green-500/20 text-green-300 border border-green-500/30'
                        : offer.status === 'sent'
                        ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                        : offer.status === 'draft'
                        ? 'bg-gray-500/20 text-gray-300 border border-gray-500/30'
                        : 'bg-red-500/20 text-red-300 border border-red-500/30'
                    }`}>
                      {offer.status === 'accepted' ? 'Geaccepteerd' : 
                       offer.status === 'sent' ? 'Verzonden' :
                       offer.status === 'draft' ? 'Concept' : 'Verlopen'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-white/60">
                    {new Date(offer.createdDate).toLocaleDateString('nl-NL')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-white/60">
                    {new Date(offer.dueDate).toLocaleDateString('nl-NL')}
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