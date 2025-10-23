"use client";
import { useState } from 'react';
import { useTheme } from "../../../contexts/ThemeContext";
import { Settings, User, Bell, Shield, Palette, Database, Key, Globe } from 'lucide-react';

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const [notifications, setNotifications] = useState({
    email: true,
    push: false,
    sms: false
  });

  const settingsSections = [
    {
      title: 'Profiel',
      icon: <User className="h-5 w-5" />,
      description: 'Beheer je accountgegevens'
    },
    {
      title: 'Notificaties',
      icon: <Bell className="h-5 w-5" />,
      description: 'Configureer je meldingen'
    },
    {
      title: 'Beveiliging',
      icon: <Shield className="h-5 w-5" />,
      description: 'Wachtwoord en beveiliging'
    },
    {
      title: 'Weergave',
      icon: <Palette className="h-5 w-5" />,
      description: 'Thema en voorkeuren'
    },
    {
      title: 'Database',
      icon: <Database className="h-5 w-5" />,
      description: 'Database instellingen'
    },
    {
      title: 'API Sleutels',
      icon: <Key className="h-5 w-5" />,
      description: 'Externe integraties'
    }
  ];

  return (
    <div className="min-h-screen space-y-8 p-6 bg-background">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Instellingen
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Beheer je account en applicatie voorkeuren
        </p>
      </div>

      {/* Settings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {settingsSections.map((section, index) => (
          <div
            key={index}
            className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow cursor-pointer"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                {section.icon}
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                {section.title}
              </h3>
            </div>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              {section.description}
            </p>
            <button className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 text-sm font-medium">
              Configureren →
            </button>
          </div>
        ))}
      </div>

      {/* Quick Settings */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
          Snelle Instellingen
        </h2>
        
        <div className="space-y-6">
          {/* Theme Toggle */}
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                Thema
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Kies tussen licht en donker thema
              </p>
            </div>
            <div className="flex bg-gray-200 dark:bg-gray-700 rounded-lg p-1">
              <button
                onClick={() => setTheme('light')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  theme === 'light'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 dark:text-gray-400'
                }`}
              >
                Licht
              </button>
              <button
                onClick={() => setTheme('dark')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  theme === 'dark'
                    ? 'bg-gray-800 text-white shadow-sm'
                    : 'text-gray-600 dark:text-gray-400'
                }`}
              >
                Donker
              </button>
            </div>
          </div>

          {/* Notifications */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">
              Notificaties
            </h3>
            <div className="space-y-3">
              <label className="flex items-center justify-between">
                <span className="text-gray-700 dark:text-gray-300">E-mail notificaties</span>
                <input
                  type="checkbox"
                  checked={notifications.email}
                  onChange={(e) => setNotifications(prev => ({ ...prev, email: e.target.checked }))}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
              </label>
              <label className="flex items-center justify-between">
                <span className="text-gray-700 dark:text-gray-300">Push notificaties</span>
                <input
                  type="checkbox"
                  checked={notifications.push}
                  onChange={(e) => setNotifications(prev => ({ ...prev, push: e.target.checked }))}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
              </label>
              <label className="flex items-center justify-between">
                <span className="text-gray-700 dark:text-gray-300">SMS notificaties</span>
                <input
                  type="checkbox"
                  checked={notifications.sms}
                  onChange={(e) => setNotifications(prev => ({ ...prev, sms: e.target.checked }))}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
              </label>
            </div>
          </div>

          {/* Database Status */}
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                Database Status
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Supabase verbinding actief
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-green-600 dark:text-green-400 text-sm font-medium">
                Verbonden
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}