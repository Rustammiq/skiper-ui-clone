"use client";
import { useState } from 'react';
import { useTheme } from "../../../contexts/ThemeContext";
import { Code, Bot, Zap, Plus, Search } from 'lucide-react';

export default function AICodingPage() {
  const { theme } = useTheme();
  const [searchTerm, setSearchTerm] = useState('');

  const aiFeatures = [
    {
      title: 'Code Generatie',
      description: 'Genereer code met AI',
      icon: <Code className="h-6 w-6" />,
      status: 'active'
    },
    {
      title: 'Code Review',
      description: 'Automatische code review',
      icon: <Bot className="h-6 w-6" />,
      status: 'beta'
    },
    {
      title: 'Smart Suggestions',
      description: 'AI-powered suggesties',
      icon: <Zap className="h-6 w-6" />,
      status: 'coming'
    }
  ];

  return (
    <div className="min-h-screen space-y-8 p-6 bg-background">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div className="flex-1 min-w-0">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            AI Coding Assistant
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Gebruik AI om je code te verbeteren en te genereren
          </p>
        </div>

        <div className="flex items-center gap-3 flex-1 sm:flex-none">
          <div className="relative flex-1 min-w-0 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Zoek AI functies..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
          </div>

          <button className="bg-blue-600 hover:bg-blue-700 text-white inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Nieuwe Prompt</span>
            <span className="sm:hidden">Nieuw</span>
          </button>
        </div>
      </div>

      {/* AI Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {aiFeatures.map((feature, index) => (
          <div
            key={index}
            className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                {feature.icon}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {feature.title}
                </h3>
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                  feature.status === 'active' 
                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100'
                    : feature.status === 'beta'
                    ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100'
                    : 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-100'
                }`}>
                  {feature.status === 'active' ? 'Actief' : 
                   feature.status === 'beta' ? 'Beta' : 'Binnenkort'}
                </span>
              </div>
            </div>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              {feature.description}
            </p>
            <button className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 text-sm font-medium">
              Gebruiken →
            </button>
          </div>
        ))}
      </div>

      {/* AI Code Editor Placeholder */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          AI Code Editor
        </h2>
        <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-8 text-center">
          <Bot className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            AI Code Assistant
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Start met het typen van je code en krijg AI-powered suggesties
          </p>
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-all">
            Start Coding
          </button>
        </div>
      </div>
    </div>
  );
}