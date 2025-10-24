"use client";
import { useState } from 'react';
import { useTheme } from "../../../contexts/ThemeContext";
import { BookOpen, Download, Plus, Search, FileText, Image, Video } from 'lucide-react';

export default function LibraryPage() {
  const { theme } = useTheme();
  const [searchTerm, setSearchTerm] = useState('');

  const libraryItems = [
    {
      id: 'LIB001',
      name: 'Website Template',
      type: 'template',
      category: 'Web Design',
      size: '2.3 MB',
      createdDate: '2025-01-20'
    },
    {
      id: 'LIB002',
      name: 'Logo Collection',
      type: 'image',
      category: 'Branding',
      size: '15.7 MB',
      createdDate: '2025-01-18'
    },
    {
      id: 'LIB003',
      name: 'Video Tutorial',
      type: 'video',
      category: 'Education',
      size: '245 MB',
      createdDate: '2025-01-15'
    }
  ];

  const categories = [
    { name: 'Templates', count: 12, icon: <FileText className="h-5 w-5" /> },
    { name: 'Images', count: 45, icon: <Image className="h-5 w-5" /> },
    { name: 'Videos', count: 8, icon: <Video className="h-5 w-5" /> },
    { name: 'Documents', count: 23, icon: <BookOpen className="h-5 w-5" /> }
  ];

  return (
    <div className="min-h-screen space-y-8 p-6 bg-background">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div className="flex-1 min-w-0">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Media Library
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Beheer je bestanden en media assets
          </p>
        </div>

        <div className="flex items-center gap-3 flex-1 sm:flex-none">
          <div className="relative flex-1 min-w-0 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Zoek bestanden..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
          </div>

          <button className="bg-blue-600 hover:bg-blue-700 text-white inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Upload Bestand</span>
            <span className="sm:hidden">Upload</span>
          </button>
        </div>
      </div>

      {/* Categories */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {categories.map((category, index) => (
          <div
            key={index}
            className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow cursor-pointer"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                {category.icon}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {category.name}
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  {category.count} bestanden
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Library Items */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Recente Bestanden ({libraryItems.length})
          </h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Naam
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Categorie
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Grootte
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Aangemaakt
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Acties
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {libraryItems.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                    {item.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100">
                      {item.type}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    {item.category}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    {item.size}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    {new Date(item.createdDate).toLocaleDateString('nl-NL')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <button className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 mr-3">
                      <Download className="h-4 w-4" />
                    </button>
                    <button className="text-gray-600 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300">
                      ⋯
                    </button>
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