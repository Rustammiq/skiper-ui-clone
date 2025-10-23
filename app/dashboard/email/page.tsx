"use client";
import DashboardCard from "../components/DashboardCard";
import { Mail, Send, Eye, MousePointer, Plus, Search } from 'lucide-react';

export default function EmailPage() {
  return (
    <div className="space-y-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">
          Email Communicatie
        </h1>
        <p className="text-white/70 text-lg">
          Beheer je email communicatie en campagnes
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <DashboardCard title="Verzonden" value={1234} growth="32%" icon={<Send className="h-5 w-5" />} />
        <DashboardCard title="Open Rate" value="24.5%" growth="8%" icon={<Eye className="h-5 w-5" />} />
        <DashboardCard title="Click Rate" value="3.2%" icon={<MousePointer className="h-5 w-5" />} />
      </div>
      
      <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl p-6 border border-gray-700/50 shadow-xl hover:shadow-2xl transition-all duration-300">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">
            Recente Email Campagnes
          </h2>
          <button className="bg-orange-600 hover:bg-orange-700 text-white inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all">
            <Plus className="h-4 w-4" />
            Nieuwe Campagne
          </button>
        </div>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 rounded-xl transition-colors bg-gray-800/30 hover:bg-gray-800/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center">
                <Mail className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="text-white font-medium">Welkom Nieuwe Klanten</h3>
                <p className="text-white/60 text-sm">Verzonden naar 156 ontvangers</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-white text-sm font-medium">24.5% open rate</p>
              <p className="text-white/60 text-xs">2 dagen geleden</p>
            </div>
          </div>
          
          <div className="flex items-center justify-between p-3 rounded-xl transition-colors bg-gray-800/30 hover:bg-gray-800/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
                <Mail className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="text-white font-medium">Maandelijkse Nieuwsbrief</h3>
                <p className="text-white/60 text-sm">Verzonden naar 89 ontvangers</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-white text-sm font-medium">18.2% open rate</p>
              <p className="text-white/60 text-xs">1 week geleden</p>
            </div>
          </div>
          
          <div className="flex items-center justify-between p-3 rounded-xl transition-colors bg-gray-800/30 hover:bg-gray-800/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                <Mail className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="text-white font-medium">Product Update</h3>
                <p className="text-white/60 text-sm">Verzonden naar 234 ontvangers</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-white text-sm font-medium">31.8% open rate</p>
              <p className="text-white/60 text-xs">2 weken geleden</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}