"use client";
import { useState } from 'react';
import { useTheme } from "../../../contexts/ThemeContext";
import DashboardCard from "../components/DashboardCard";
import { FolderOpen, Users, Clock, CheckCircle, Plus, Search } from 'lucide-react';

export default function ProjectsPage() {
  const { theme } = useTheme();
  const [searchTerm, setSearchTerm] = useState('');

  // Mock data voor projecten
  const mockProjects = [
    {
      id: 'P20250001',
      name: 'Website Redesign',
      customer: 'Jan de Vries',
      status: 'active',
      startDate: '2025-01-01',
      endDate: '2025-03-01',
      budget: 2500.00,
      progress: 65
    },
    {
      id: 'P20250002',
      name: 'E-commerce Platform',
      customer: 'Piet Bakker',
      status: 'active',
      startDate: '2025-01-15',
      endDate: '2025-04-15',
      budget: 8500.00,
      progress: 30
    },
    {
      id: 'P20250003',
      name: 'Logo Design',
      customer: 'Lisa Jansen',
      status: 'planning',
      startDate: '2025-02-01',
      endDate: '2025-02-15',
      budget: 750.00,
      progress: 0
    }
  ];

  const stats = {
    total: 8,
    active: 4,
    completed: 3,
    planning: 1,
    totalBudget: 25600,
    avgBudget: 3200
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div className="flex-1 min-w-0">
          <h1 className="text-3xl font-bold text-white mb-2">
            Projecten Overzicht
          </h1>
          <p className="text-white/70">
            Beheer je projecten en voortgang
          </p>
        </div>

        <div className="flex items-center gap-3 flex-1 sm:flex-none">
          <div className="relative flex-1 min-w-0 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/60" />
            <input
              type="text"
              placeholder="Zoek projecten..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-white/20 rounded-lg bg-white/10 backdrop-blur-xl text-white placeholder-white/60 focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
            />
          </div>

          <button className="bg-orange-600 hover:bg-orange-700 text-white inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Nieuw Project</span>
            <span className="sm:hidden">Nieuw</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <DashboardCard
          title="Totaal Projecten"
          value={stats.total}
          growth="20%"
          icon={<FolderOpen className="h-5 w-5" />}
          description="Alle projecten dit jaar"
        />
        <DashboardCard
          title="Actief"
          value={stats.active}
          growth="15%"
          icon={<Clock className="h-5 w-5" />}
          description="Momenteel lopend"
        />
        <DashboardCard
          title="Voltooid"
          value={stats.completed}
          growth="25%"
          icon={<CheckCircle className="h-5 w-5" />}
          description="Succesvol afgerond"
        />
        <DashboardCard
          title="Planning"
          value={stats.planning}
          growth="5%"
          icon={<Users className="h-5 w-5" />}
          description="In voorbereiding"
        />
        <DashboardCard
          title="Totale Budget"
          value={`€${stats.totalBudget.toLocaleString()}`}
          growth="18%"
          icon={<FolderOpen className="h-5 w-5" />}
          description="Alle projecten"
        />
        <DashboardCard
          title="Gem. Budget"
          value={`€${stats.avgBudget.toLocaleString()}`}
          growth="12%"
          icon={<FolderOpen className="h-5 w-5" />}
          description="Per project"
        />
      </div>

      {/* Projects Table */}
      <div className="bg-white/10 backdrop-blur-xl rounded-lg border border-white/20 overflow-hidden">
        <div className="px-6 py-4 border-b border-white/20">
          <h3 className="text-lg font-semibold text-white">
            Projecten Lijst ({mockProjects.length})
          </h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-white/10">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-white/80 uppercase tracking-wider">
                  Project #
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-white/80 uppercase tracking-wider">
                  Naam
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-white/80 uppercase tracking-wider">
                  Klant
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-white/80 uppercase tracking-wider">
                  Budget
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-white/80 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-white/80 uppercase tracking-wider">
                  Voortgang
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-white/80 uppercase tracking-wider">
                  Einddatum
                </th>
              </tr>
            </thead>
            <tbody className="bg-white/5 divide-y divide-white/10">
              {mockProjects.map((project) => (
                <tr key={project.id} className="hover:bg-white/10 cursor-pointer">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-white">
                    {project.id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                    {project.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                    {project.customer}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                    {new Intl.NumberFormat('nl-NL', {
                      style: 'currency',
                      currency: 'EUR'
                    }).format(project.budget)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      project.status === 'active' 
                        ? 'bg-orange-100 text-orange-800'
                        : project.status === 'completed'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {project.status === 'active' ? 'Actief' : 
                       project.status === 'completed' ? 'Voltooid' : 'Planning'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-full bg-white/20 rounded-full h-2 mr-2">
                        <div 
                          className="bg-orange-500 h-2 rounded-full" 
                          style={{ width: `${project.progress}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-white/80">
                        {project.progress}%
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-white/80">
                    {new Date(project.endDate).toLocaleDateString('nl-NL')}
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