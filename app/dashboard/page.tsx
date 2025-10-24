"use client"

import React from 'react'
import { Home, FileText, Users, Settings, LogOut } from 'lucide-react'

export default function SimpleDashboardPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-4xl font-bold text-foreground mb-2">
          Dashboard
        </h2>
        <p className="text-foreground/70 text-lg">
          Welkom terug! Hier is een overzicht van je activiteiten.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-card backdrop-blur-xl rounded-2xl p-6 border border-border shadow-xl hover:shadow-2xl hover:shadow-primary/20 transition-all duration-300 group relative overflow-hidden">
          <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-muted-foreground">
                  Totale Omzet
                </h3>
                <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <span className="text-primary-foreground text-xl font-bold">€</span>
                </div>
              </div>
              <p className="text-3xl font-bold text-foreground mb-2 group-hover:scale-105 transition-transform duration-300">
                €45,231
              </p>
              <p className="text-sm text-chart-2 flex items-center gap-1">
                <span className="w-2 h-2 bg-chart-2 rounded-full animate-pulse"></span>
                +20.1% van vorige maand
              </p>
            </div>
          </div>

        <div className="bg-muted backdrop-blur-xl rounded-2xl p-6 border border-border shadow-xl hover:shadow-2xl hover:shadow-chart-2/20 transition-all duration-300 group relative overflow-hidden">
          <div className="absolute inset-0 bg-chart-2/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-muted-foreground">
                  Nieuwe Klanten
                </h3>
                <div className="w-12 h-12 bg-chart-2 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <Users className="w-6 h-6 text-foreground" />
                </div>
              </div>
              <p className="text-3xl font-bold text-foreground mb-2 group-hover:scale-105 transition-transform duration-300">
                +2,350
              </p>
              <p className="text-sm text-chart-2 flex items-center gap-1">
                <span className="w-2 h-2 bg-chart-2 rounded-full animate-pulse"></span>
                +180.1% van vorige maand
              </p>
            </div>
          </div>

        <div className="bg-card backdrop-blur-xl rounded-2xl p-6 border border-border shadow-xl hover:shadow-2xl hover:shadow-primary/20 transition-all duration-300 group relative overflow-hidden">
          <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-muted-foreground">
                  Verzonden Offertes
                </h3>
                <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <FileText className="w-6 h-6 text-primary-foreground" />
                </div>
              </div>
              <p className="text-3xl font-bold text-foreground mb-2 group-hover:scale-105 transition-transform duration-300">
                1,234
              </p>
              <p className="text-sm text-chart-2 flex items-center gap-1">
                <span className="w-2 h-2 bg-chart-2 rounded-full animate-pulse"></span>
                +19% van vorige maand
              </p>
            </div>
          </div>

        <div className="bg-card backdrop-blur-xl rounded-2xl p-6 border border-border shadow-xl hover:shadow-2xl hover:shadow-primary/20 transition-all duration-300 group relative overflow-hidden">
          <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-muted-foreground">
                  Conversie Ratio
                </h3>
                <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <span className="text-primary-foreground text-xl font-bold">%</span>
                </div>
              </div>
              <p className="text-3xl font-bold text-foreground mb-2 group-hover:scale-105 transition-transform duration-300">
                57.3%
              </p>
              <p className="text-sm text-chart-2 flex items-center gap-1">
                <span className="w-2 h-2 bg-chart-2 rounded-full animate-pulse"></span>
                +2.1% van vorige maand
              </p>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-muted backdrop-blur-xl rounded-2xl p-6 border border-border shadow-xl hover:shadow-2xl transition-all duration-300">
          <h3 className="text-lg font-semibold text-foreground mb-6 flex items-center gap-2">
            <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
            Recente Activiteit
          </h3>
          <div className="space-y-4">
            <div className="flex items-center gap-4 pb-4 border-b border-border hover:bg-accent rounded-lg p-3 transition-all duration-300 group">
              <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <FileText className="w-6 h-6 text-primary-foreground" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors duration-300">
                  Nieuwe offerte aangemaakt
                </p>
                <p className="text-sm text-muted-foreground">
                  Voor Acme Corp - €5,400
                </p>
              </div>
              <span className="text-sm text-muted-foreground bg-muted px-3 py-1 rounded-full">
                2 min geleden
              </span>
            </div>

            <div className="flex items-center gap-4 pb-4 border-b border-border hover:bg-accent rounded-lg p-3 transition-all duration-300 group">
              <div className="w-12 h-12 bg-chart-2 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <Users className="w-6 h-6 text-foreground" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground group-hover:text-chart-2 transition-colors duration-300">
                  Nieuwe klant toegevoegd
                </p>
                <p className="text-sm text-muted-foreground">
                  TechStart B.V.
                </p>
              </div>
              <span className="text-sm text-muted-foreground bg-muted px-3 py-1 rounded-full">
                15 min geleden
              </span>
            </div>

            <div className="flex items-center gap-4 hover:bg-accent rounded-lg p-3 transition-all duration-300 group">
              <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <FileText className="w-6 h-6 text-primary-foreground" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors duration-300">
                  Offerte geaccepteerd
                </p>
                <p className="text-sm text-muted-foreground">
                  Door InnovateTech - €12,500
                </p>
              </div>
              <span className="text-sm text-muted-foreground bg-muted px-3 py-1 rounded-full">
                1 uur geleden
              </span>
            </div>
          </div>
      </div>
    </div>
  )
}
