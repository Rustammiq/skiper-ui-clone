'use client';

import { useState } from 'react';
import { useTheme } from '../../../contexts/ThemeContext';
import { Bell, Database, Globe, Key, Palette, Settings, Shield, User } from 'lucide-react';

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const [notifications, setNotifications] = useState({
    email: true,
    push: false,
    sms: false,
  });

  const settingsSections = [
    {
      title: 'Profiel',
      icon: <User className="h-5 w-5" />,
      description: 'Beheer je accountgegevens',
    },
    {
      title: 'Notificaties',
      icon: <Bell className="h-5 w-5" />,
      description: 'Configureer je meldingen',
    },
    {
      title: 'Beveiliging',
      icon: <Shield className="h-5 w-5" />,
      description: 'Wachtwoord en beveiliging',
    },
    {
      title: 'Weergave',
      icon: <Palette className="h-5 w-5" />,
      description: 'Thema en voorkeuren',
    },
    {
      title: 'Database',
      icon: <Database className="h-5 w-5" />,
      description: 'Database instellingen',
    },
    {
      title: 'API Sleutels',
      icon: <Key className="h-5 w-5" />,
      description: 'Externe integraties',
    },
  ];

  return (
    <div className="min-h-screen space-y-8 p-6 bg-background">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground dark:text-foreground mb-2">
          Instellingen
        </h1>
        <p className="text-muted-foreground dark:text-muted-foreground">
          Beheer je account en applicatie voorkeuren
        </p>
      </div>

      {/* Settings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {settingsSections.map((section, index) => (
          <div
            key={index}
            className="bg-white dark:bg-accent rounded-lg border border-border dark:border-border p-6 hover:shadow-md transition-shadow cursor-pointer"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-primary dark:bg-primary rounded-lg">
                {section.icon}
              </div>
              <h3 className="text-lg font-semibold text-foreground dark:text-foreground">
                {section.title}
              </h3>
            </div>
            <p className="text-muted-foreground dark:text-muted-foreground mb-4">
              {section.description}
            </p>
            <button className="text-primary dark:text-primary hover:text-primary dark:hover:text-primary text-sm font-medium">
              Configureren →
            </button>
          </div>
        ))}
      </div>

      {/* Quick Settings */}
      <div className="bg-white dark:bg-accent rounded-lg border border-border dark:border-border p-6">
        <h2 className="text-xl font-semibold text-foreground dark:text-foreground mb-6">
          Snelle Instellingen
        </h2>

        <div className="space-y-6">
          {/* Theme Toggle */}
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-medium text-foreground dark:text-foreground">
                Thema
              </h3>
              <p className="text-muted-foreground dark:text-muted-foreground">
                Kies tussen licht en donker thema
              </p>
            </div>
            <div className="flex bg-card dark:bg-accent rounded-lg p-1">
              <button
                onClick={() => setTheme('light')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  theme === 'light' ?
                    'bg-white text-foreground shadow-sm' :
                    'text-muted-foreground dark:text-muted-foreground'
                }`}
              >
                Licht
              </button>
              <button
                onClick={() => setTheme('dark')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  theme === 'dark' ?
                    'bg-accent text-foreground shadow-sm' :
                    'text-muted-foreground dark:text-muted-foreground'
                }`}
              >
                Donker
              </button>
            </div>
          </div>

          {/* Notifications */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-foreground dark:text-foreground">
              Notificaties
            </h3>
            <div className="space-y-3">
              <label className="flex items-center justify-between">
                <span className="text-muted-foreground dark:text-muted-foreground">E-mail notificaties</span>
                <input
                  type="checkbox"
                  checked={notifications.email}
                  onChange={(e) => setNotifications(prev => ({ ...prev, email: e.target.checked }))}
                  className="rounded border-border text-primary focus:ring-blue-500"
                />
              </label>
              <label className="flex items-center justify-between">
                <span className="text-muted-foreground dark:text-muted-foreground">Push notificaties</span>
                <input
                  type="checkbox"
                  checked={notifications.push}
                  onChange={(e) => setNotifications(prev => ({ ...prev, push: e.target.checked }))}
                  className="rounded border-border text-primary focus:ring-blue-500"
                />
              </label>
              <label className="flex items-center justify-between">
                <span className="text-muted-foreground dark:text-muted-foreground">SMS notificaties</span>
                <input
                  type="checkbox"
                  checked={notifications.sms}
                  onChange={(e) => setNotifications(prev => ({ ...prev, sms: e.target.checked }))}
                  className="rounded border-border text-primary focus:ring-blue-500"
                />
              </label>
            </div>
          </div>

          {/* Database Status */}
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-medium text-foreground dark:text-foreground">
                Database Status
              </h3>
              <p className="text-muted-foreground dark:text-muted-foreground">
                Supabase verbinding actief
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-chart-2 rounded-full"></div>
              <span className="text-chart-2 dark:text-chart-2 text-sm font-medium">
                Verbonden
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
