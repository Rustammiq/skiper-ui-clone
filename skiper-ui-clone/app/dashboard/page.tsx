"use client"

import React from 'react'
import { Home, FileText, Users, Settings, LogOut } from 'lucide-react'

export default function SimpleDashboardPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-4xl font-bold text-white mb-2">
          Dashboard
        </h2>
        <p className="text-white/70 text-lg">
          Welkom terug! Hier is een overzicht van je activiteiten.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-gray-800/30 backdrop-blur-xl rounded-2xl p-6 border border-gray-600/40 shadow-xl hover:shadow-2xl hover:shadow-orange-500/20 transition-all duration-300 group relative overflow-hidden">
          <div className="absolute inset-0 bg-orange-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-white/80">
                  Totale Omzet
                </h3>
                <div className="w-12 h-12 bg-orange-500 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <span className="text-white text-xl font-bold">€</span>
                </div>
              </div>
              <p className="text-3xl font-bold text-white mb-2 group-hover:scale-105 transition-transform duration-300">
                €45,231
              </p>
              <p className="text-sm text-green-400 flex items-center gap-1">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                +20.1% van vorige maand
              </p>
            </div>
          </div>

        <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl p-6 border border-gray-700/50 shadow-xl hover:shadow-2xl hover:shadow-green-500/20 transition-all duration-300 group relative overflow-hidden">
          <div className="absolute inset-0 bg-green-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-white/80">
                  Nieuwe Klanten
                </h3>
                <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <Users className="w-6 h-6 text-white" />
                </div>
              </div>
              <p className="text-3xl font-bold text-white mb-2 group-hover:scale-105 transition-transform duration-300">
                +2,350
              </p>
              <p className="text-sm text-green-400 flex items-center gap-1">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                +180.1% van vorige maand
              </p>
            </div>
          </div>

        <div className="bg-gray-800/30 backdrop-blur-xl rounded-2xl p-6 border border-gray-600/40 shadow-xl hover:shadow-2xl hover:shadow-orange-500/20 transition-all duration-300 group relative overflow-hidden">
          <div className="absolute inset-0 bg-orange-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-white/80">
                  Verzonden Offertes
                </h3>
                <div className="w-12 h-12 bg-orange-500 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <FileText className="w-6 h-6 text-white" />
                </div>
              </div>
              <p className="text-3xl font-bold text-white mb-2 group-hover:scale-105 transition-transform duration-300">
                1,234
              </p>
              <p className="text-sm text-green-400 flex items-center gap-1">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                +19% van vorige maand
              </p>
            </div>
          </div>

        <div className="bg-gray-800/30 backdrop-blur-xl rounded-2xl p-6 border border-gray-600/40 shadow-xl hover:shadow-2xl hover:shadow-orange-500/20 transition-all duration-300 group relative overflow-hidden">
          <div className="absolute inset-0 bg-orange-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-white/80">
                  Conversie Ratio
                </h3>
                <div className="w-12 h-12 bg-orange-500 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <span className="text-white text-xl font-bold">%</span>
                </div>
              </div>
              <p className="text-3xl font-bold text-white mb-2 group-hover:scale-105 transition-transform duration-300">
                57.3%
              </p>
              <p className="text-sm text-green-400 flex items-center gap-1">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                +2.1% van vorige maand
              </p>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl p-6 border border-gray-700/50 shadow-xl hover:shadow-2xl transition-all duration-300">
          <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
            <div className="w-2 h-2 bg-orange-400 rounded-full animate-pulse"></div>
            Recente Activiteit
          </h3>
          <div className="space-y-4">
            <div className="flex items-center gap-4 pb-4 border-b border-gray-700/50 hover:bg-gray-800/30 rounded-lg p-3 transition-all duration-300 group">
              <div className="w-12 h-12 bg-orange-500 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-white group-hover:text-orange-300 transition-colors duration-300">
                  Nieuwe offerte aangemaakt
                </p>
                <p className="text-sm text-white/60">
                  Voor Acme Corp - €5,400
                </p>
              </div>
              <span className="text-sm text-white/60 bg-gray-800/50 px-3 py-1 rounded-full">
                2 min geleden
              </span>
            </div>

            <div className="flex items-center gap-4 pb-4 border-b border-gray-700/50 hover:bg-gray-800/30 rounded-lg p-3 transition-all duration-300 group">
              <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-white group-hover:text-green-300 transition-colors duration-300">
                  Nieuwe klant toegevoegd
                </p>
                <p className="text-sm text-white/60">
                  TechStart B.V.
                </p>
              </div>
              <span className="text-sm text-white/60 bg-gray-800/50 px-3 py-1 rounded-full">
                15 min geleden
              </span>
            </div>

            <div className="flex items-center gap-4 hover:bg-gray-800/30 rounded-lg p-3 transition-all duration-300 group">
              <div className="w-12 h-12 bg-orange-500 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-white group-hover:text-orange-300 transition-colors duration-300">
                  Offerte geaccepteerd
                </p>
                <p className="text-sm text-white/60">
                  Door InnovateTech - €12,500
                </p>
              </div>
              <span className="text-sm text-white/60 bg-gray-800/50 px-3 py-1 rounded-full">
                1 uur geleden
              </span>
            </div>
          </div>
      </div>
    </div>
  )
}
