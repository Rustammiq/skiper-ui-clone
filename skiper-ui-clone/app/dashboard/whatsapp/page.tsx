"use client";
import DashboardCard from "../components/DashboardCard";
import { MessageSquare, Send, Users, Clock, Plus } from 'lucide-react';

export default function WhatsappPage() {
  return (
    <div className="space-y-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">
          WhatsApp Communicatie
        </h1>
        <p className="text-white/70 text-lg">
          Beheer je WhatsApp berichten en automatisering
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <DashboardCard title="Berichten Verzonden" value={456} growth="28%" icon={<Send className="h-5 w-5" />} />
        <DashboardCard title="Response Rate" value="78%" growth="12%" icon={<MessageSquare className="h-5 w-5" />} />
        <DashboardCard title="Actieve Chats" value={23} icon={<Users className="h-5 w-5" />} />
      </div>
      
      <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl p-6 border border-gray-700/50 shadow-xl hover:shadow-2xl transition-all duration-300">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">
            Recente WhatsApp Gesprekken
          </h2>
          <button className="bg-orange-600 hover:bg-orange-700 text-white inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all">
            <Plus className="h-4 w-4" />
            Nieuw Bericht
          </button>
        </div>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 rounded-xl transition-colors bg-gray-800/30 hover:bg-gray-800/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
                <MessageSquare className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="text-white font-medium">Jan de Vries</h3>
                <p className="text-white/60 text-sm">Hoi, ik heb een vraag over de offerte...</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-white text-sm font-medium">2 min geleden</p>
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
            </div>
          </div>
          
          <div className="flex items-center justify-between p-3 rounded-xl transition-colors bg-gray-800/30 hover:bg-gray-800/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
                <MessageSquare className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="text-white font-medium">Lisa Jansen</h3>
                <p className="text-white/60 text-sm">Bedankt voor de snelle reactie!</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-white text-sm font-medium">15 min geleden</p>
              <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
            </div>
          </div>
          
          <div className="flex items-center justify-between p-3 rounded-xl transition-colors bg-gray-800/30 hover:bg-gray-800/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
                <MessageSquare className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="text-white font-medium">Piet Bakker</h3>
                <p className="text-white/60 text-sm">Wanneer kunnen we afspreken?</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-white text-sm font-medium">1 uur geleden</p>
              <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}