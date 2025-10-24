"use client";
import DashboardCard from "../components/DashboardCard";
import { Users, Mail, Phone, Building } from 'lucide-react';

export default function ContactpersoonPage() {
  return (
    <div className="space-y-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">
          Contactpersonen
        </h1>
        <p className="text-white/70 text-lg">
          Beheer je contactpersonen en klantgegevens
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <DashboardCard title="Totaal Contacten" value={156} growth="12%" icon={<Users className="h-5 w-5" />} />
        <DashboardCard title="Nieuwe Deze Maand" value={23} growth="8%" icon={<Users className="h-5 w-5" />} />
        <DashboardCard title="Actieve Contacten" value={89} icon={<Users className="h-5 w-5" />} />
      </div>
      
      <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl p-6 border border-gray-700/50 shadow-xl hover:shadow-2xl transition-all duration-300">
        <h2 className="text-lg font-semibold text-white mb-4">
          Recent Toegevoegde Contacten
        </h2>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 rounded-xl transition-colors bg-gray-800/30 hover:bg-gray-800/50">
            <div>
              <h3 className="text-white font-medium">Jan de Vries</h3>
              <p className="text-white/60 text-sm">Acme Corporation</p>
            </div>
            <div className="flex items-center gap-2 text-white/60">
              <Mail className="h-4 w-4" />
              <Phone className="h-4 w-4" />
            </div>
          </div>
          
          <div className="flex items-center justify-between p-3 rounded-xl transition-colors bg-gray-800/30 hover:bg-gray-800/50">
            <div>
              <h3 className="text-white font-medium">Lisa Jansen</h3>
              <p className="text-white/60 text-sm">TechStart B.V.</p>
            </div>
            <div className="flex items-center gap-2 text-white/60">
              <Mail className="h-4 w-4" />
              <Phone className="h-4 w-4" />
            </div>
          </div>
          
          <div className="flex items-center justify-between p-3 rounded-xl transition-colors bg-gray-800/30 hover:bg-gray-800/50">
            <div>
              <h3 className="text-white font-medium">Piet Bakker</h3>
              <p className="text-white/60 text-sm">InnovateTech</p>
            </div>
            <div className="flex items-center gap-2 text-white/60">
              <Mail className="h-4 w-4" />
              <Phone className="h-4 w-4" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}