"use client";
import { useState, useEffect } from 'react';
import { useTheme } from "../../../contexts/ThemeContext";
import { BookOpen, Download, Plus, Search, FileText, Image, Video, Bot, Sparkles, FolderOpen, Tag, Eye, Brain, Zap, Star, AlertTriangle, CheckCircle, Clock, Filter, SortAsc, Grid, List } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

export default function LibraryPage() {
  const { theme } = useTheme();
  const [searchTerm, setSearchTerm] = useState('');
  const [aiMode, setAiMode] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'name' | 'date' | 'size' | 'aiScore'>('date');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const libraryItems = [
    {
      id: 'LIB001',
      name: 'Website Template',
      type: 'template',
      category: 'Web Design',
      size: '2.3 MB',
      createdDate: '2025-01-20',
      aiInsights: {
        contentAnalysis: 'Modern responsive design template with clean UI components',
        suggestedTags: ['responsive', 'modern', 'clean', 'ui'],
        qualityScore: 0.92,
        duplicateRisk: 0.15,
        optimizationSuggestions: ['Compress images', 'Minify CSS'],
        relatedFiles: ['LIB004', 'LIB007'],
        aiGenerated: true
      }
    },
    {
      id: 'LIB002',
      name: 'Logo Collection',
      type: 'image',
      category: 'Branding',
      size: '15.7 MB',
      createdDate: '2025-01-18',
      aiInsights: {
        contentAnalysis: 'Professional logo collection with vector graphics and multiple formats',
        suggestedTags: ['logo', 'vector', 'professional', 'branding'],
        qualityScore: 0.88,
        duplicateRisk: 0.05,
        optimizationSuggestions: ['Convert to SVG', 'Reduce file size'],
        relatedFiles: ['LIB005', 'LIB008'],
        aiGenerated: false
      }
    },
    {
      id: 'LIB003',
      name: 'Video Tutorial',
      type: 'video',
      category: 'Education',
      size: '245 MB',
      createdDate: '2025-01-15',
      aiInsights: {
        contentAnalysis: 'Educational video tutorial covering advanced React concepts',
        suggestedTags: ['tutorial', 'react', 'education', 'video'],
        qualityScore: 0.85,
        duplicateRisk: 0.25,
        optimizationSuggestions: ['Compress video', 'Add subtitles'],
        relatedFiles: ['LIB006', 'LIB009'],
        aiGenerated: true
      }
    },
    {
      id: 'LIB004',
      name: 'UI Component Library',
      type: 'template',
      category: 'Web Design',
      size: '8.2 MB',
      createdDate: '2025-01-12',
      aiInsights: {
        contentAnalysis: 'Comprehensive UI component library with React and Vue versions',
        suggestedTags: ['components', 'react', 'vue', 'ui'],
        qualityScore: 0.94,
        duplicateRisk: 0.08,
        optimizationSuggestions: ['Update dependencies', 'Add TypeScript definitions'],
        relatedFiles: ['LIB001', 'LIB007'],
        aiGenerated: true
      }
    },
    {
      id: 'LIB005',
      name: 'Brand Guidelines',
      type: 'document',
      category: 'Branding',
      size: '3.1 MB',
      createdDate: '2025-01-10',
      aiInsights: {
        contentAnalysis: 'Complete brand guidelines document with color palettes and typography',
        suggestedTags: ['brand', 'guidelines', 'design', 'document'],
        qualityScore: 0.91,
        duplicateRisk: 0.02,
        optimizationSuggestions: ['Add interactive elements', 'Update color codes'],
        relatedFiles: ['LIB002', 'LIB008'],
        aiGenerated: false
      }
    }
  ];

  const categories = [
    { name: 'Templates', count: 12, icon: <FileText className="h-5 w-5" />, aiOptimized: true },
    { name: 'Images', count: 45, icon: <Image className="h-5 w-5" />, aiOptimized: false },
    { name: 'Videos', count: 8, icon: <Video className="h-5 w-5" />, aiOptimized: true },
    { name: 'Documents', count: 23, icon: <BookOpen className="h-5 w-5" />, aiOptimized: false }
  ];

  // AI-powered search suggestions
  const aiSearchSuggestions = [
    'Find high-quality templates',
    'Show AI-generated content',
    'Find duplicate files',
    'Show optimization suggestions',
    'Find related files',
    'Show recent uploads',
    'Find large files',
    'Show brand assets'
  ];

  // Filter and sort items based on current settings
  const filteredItems = libraryItems
    .filter(item => {
      const matchesSearch = !searchTerm || 
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (aiMode && item.aiInsights?.suggestedTags?.some(tag => 
          tag.toLowerCase().includes(searchTerm.toLowerCase())
        ));
      
      const matchesCategory = filterCategory === 'all' || item.category === filterCategory;
      
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'date':
          return new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime();
        case 'size':
          return parseFloat(b.size) - parseFloat(a.size);
        case 'aiScore':
          return (b.aiInsights?.qualityScore || 0) - (a.aiInsights?.qualityScore || 0);
        default:
          return 0;
      }
    });

  // Generate AI suggestions based on search term
  useEffect(() => {
    if (aiMode && searchTerm) {
      const suggestions = aiSearchSuggestions.filter(suggestion =>
        suggestion.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setAiSuggestions(suggestions.slice(0, 3));
    } else if (aiMode && !searchTerm) {
      setAiSuggestions(aiSearchSuggestions.slice(0, 4));
    } else {
      setAiSuggestions([]);
    }
  }, [searchTerm, aiMode]);

  const handleAiAnalysis = async () => {
    setIsAnalyzing(true);
    // Simulate AI analysis
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsAnalyzing(false);
    toast.success('AI analysis completed! Found 3 optimization opportunities.', { duration: 3000 });
  };

  const handleOptimizeFile = (fileId: string) => {
    toast.success(`Optimizing file ${fileId}...`, { duration: 2000 });
  };

  const handleOrganizeFiles = () => {
    toast.success('AI is organizing your files...', { duration: 2000 });
  };

  return (
    <div className="min-h-screen space-y-8 p-6 bg-background">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold text-foreground dark:text-foreground">
              Media Library
            </h1>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setAiMode(!aiMode)}
              className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium transition-all ${
                aiMode 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-accent text-muted-foreground hover:bg-accent/80'
              }`}
            >
              <Bot className="h-4 w-4" />
              AI Mode
            </motion.button>
          </div>
          <p className="text-muted-foreground dark:text-muted-foreground">
            {aiMode 
              ? 'AI-powered file management and content analysis' 
              : 'Beheer je bestanden en media assets'
            }
          </p>
        </div>

        <div className="flex items-center gap-3 flex-1 sm:flex-none">
          <div className="relative flex-1 min-w-0 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder={aiMode ? "AI-powered search..." : "Zoek bestanden..."}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-border dark:border-border rounded-lg bg-white dark:bg-accent focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
            {aiMode && (
              <Sparkles className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
            )}
          </div>

          <div className="flex items-center gap-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleAiAnalysis}
              disabled={isAnalyzing}
              className="bg-primary hover:bg-primary/90 text-foreground inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all disabled:opacity-50"
            >
              {isAnalyzing ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                >
                  <Brain className="h-4 w-4" />
                </motion.div>
              ) : (
                <Brain className="h-4 w-4" />
              )}
              <span className="hidden sm:inline">
                {isAnalyzing ? 'Analyzing...' : 'AI Analysis'}
              </span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-primary hover:bg-primary/90 text-foreground inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Upload Bestand</span>
              <span className="sm:hidden">Upload</span>
            </motion.button>
          </div>
        </div>
      </div>

      {/* AI Suggestions */}
      {aiMode && aiSuggestions.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-accent/50 border border-border rounded-lg p-4"
        >
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-foreground">AI Suggestions</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {aiSuggestions.map((suggestion, index) => (
              <motion.button
                key={index}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSearchTerm(suggestion)}
                className="px-3 py-1 bg-primary/20 text-primary text-xs rounded-full hover:bg-primary/30 transition-colors"
              >
                {suggestion}
              </motion.button>
            ))}
          </div>
        </motion.div>
      )}

      {/* Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-accent rounded-lg p-1">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-md transition-all ${
                viewMode === 'grid' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'
              }`}
            >
              <Grid className="h-4 w-4" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-md transition-all ${
                viewMode === 'list' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'
              }`}
            >
              <List className="h-4 w-4" />
            </motion.button>
          </div>

          {/* Sort Options */}
          <div className="flex items-center gap-2">
            <SortAsc className="h-4 w-4 text-muted-foreground" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-accent border border-border rounded-lg px-3 py-2 text-sm"
              aria-label="Sort by"
              title="Sort by"
            >
              <option value="date">Datum</option>
              <option value="name">Naam</option>
              <option value="size">Grootte</option>
              {aiMode && <option value="aiScore">AI Score</option>}
            </select>
          </div>

          {/* Category Filter */}
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="bg-accent border border-border rounded-lg px-3 py-2 text-sm"
              aria-label="Filter by category"
              title="Filter by category"
            >
              <option value="all">Alle Categorieën</option>
              <option value="Web Design">Web Design</option>
              <option value="Branding">Branding</option>
              <option value="Education">Education</option>
            </select>
          </div>
        </div>

        {/* AI Actions */}
        {aiMode && (
          <div className="flex items-center gap-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleOrganizeFiles}
              className="flex items-center gap-2 px-3 py-2 bg-accent hover:bg-accent/80 text-foreground rounded-lg text-sm font-medium transition-all"
            >
              <FolderOpen className="h-4 w-4" />
              Organize Files
            </motion.button>
          </div>
        )}
      </div>

      {/* Categories */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {categories.map((category, index) => (
          <motion.div
            key={index}
            whileHover={{ y: -2, scale: 1.02 }}
            className="bg-white dark:bg-accent rounded-lg border border-border dark:border-border p-6 hover:shadow-md transition-shadow cursor-pointer relative overflow-hidden"
          >
            {category.aiOptimized && (
              <div className="absolute top-2 right-2">
                <div className="flex items-center gap-1 px-2 py-1 bg-primary/20 text-primary rounded-full text-xs">
                  <Bot className="h-3 w-3" />
                  AI
                </div>
              </div>
            )}
            
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-primary dark:bg-primary rounded-lg">
                {category.icon}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-foreground dark:text-foreground">
                  {category.name}
                </h3>
                <p className="text-muted-foreground dark:text-muted-foreground">
                  {category.count} bestanden
                </p>
                {category.aiOptimized && (
                  <p className="text-xs text-primary mt-1">
                    AI-optimized
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Library Items */}
      <div className="bg-white dark:bg-accent rounded-lg border border-border dark:border-border overflow-hidden">
        <div className="px-6 py-4 border-b border-border dark:border-border">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-foreground dark:text-foreground">
              {aiMode ? 'AI-Enhanced Files' : 'Recente Bestanden'} ({filteredItems.length})
            </h3>
            {aiMode && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Brain className="h-4 w-4" />
                <span>AI-powered organization</span>
              </div>
            )}
          </div>
        </div>
        
        {viewMode === 'grid' ? (
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item) => (
              <motion.div
                key={item.id}
                whileHover={{ y: -2, scale: 1.02 }}
                className="bg-background border border-border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer relative overflow-hidden"
              >
                {/* AI Badge */}
                {item.aiInsights?.aiGenerated && (
                  <div className="absolute top-2 right-2">
                    <div className="flex items-center gap-1 px-2 py-1 bg-primary/20 text-primary rounded-full text-xs">
                      <Bot className="h-3 w-3" />
                      AI
                    </div>
                  </div>
                )}

                {/* File Icon & Info */}
                <div className="flex items-start gap-3 mb-3">
                  <div className="p-2 bg-primary/20 rounded-lg">
                    {item.type === 'template' && <FileText className="h-6 w-6 text-primary" />}
                    {item.type === 'image' && <Image className="h-6 w-6 text-primary" />}
                    {item.type === 'video' && <Video className="h-6 w-6 text-primary" />}
                    {item.type === 'document' && <BookOpen className="h-6 w-6 text-primary" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-foreground line-clamp-1">{item.name}</h4>
                    <p className="text-sm text-muted-foreground">{item.category}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-muted-foreground">{item.size}</span>
                      <span className="text-xs text-muted-foreground">•</span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(item.createdDate).toLocaleDateString('nl-NL')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* AI Insights */}
                {aiMode && item.aiInsights && (
                  <div className="space-y-3">
                    {/* Quality Score */}
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">Quality Score</span>
                      <div className="flex items-center gap-1">
                        <Star className="h-3 w-3 text-primary" />
                        <span className="text-xs font-medium text-primary">
                          {Math.round(item.aiInsights.qualityScore * 100)}%
                        </span>
                      </div>
                    </div>

                    {/* Content Analysis */}
                    <div className="text-xs text-muted-foreground bg-accent/50 p-2 rounded">
                      {item.aiInsights.contentAnalysis}
                    </div>

                    {/* Suggested Tags */}
                    <div className="flex flex-wrap gap-1">
                      {item.aiInsights.suggestedTags.slice(0, 3).map((tag, idx) => (
                        <span key={idx} className="px-2 py-1 bg-primary/20 text-primary text-xs rounded-full">
                          {tag}
                        </span>
                      ))}
                    </div>

                    {/* Optimization Suggestions */}
                    {item.aiInsights.optimizationSuggestions.length > 0 && (
                      <div className="space-y-1">
                        <div className="flex items-center gap-1">
                          <Zap className="h-3 w-3 text-orange-400" />
                          <span className="text-xs font-medium text-orange-400">Optimize:</span>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {item.aiInsights.optimizationSuggestions[0]}
                        </div>
                      </div>
                    )}

                    {/* Duplicate Risk */}
                    {item.aiInsights.duplicateRisk > 0.2 && (
                      <div className="flex items-center gap-1">
                        <AlertTriangle className="h-3 w-3 text-yellow-400" />
                        <span className="text-xs text-yellow-400">
                          {Math.round(item.aiInsights.duplicateRisk * 100)}% duplicate risk
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center justify-between mt-4 pt-3 border-t border-border">
                  <div className="flex items-center gap-2">
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors"
                    >
                      <Download className="h-4 w-4" />
                    </motion.button>
                    {aiMode && item.aiInsights && (
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => handleOptimizeFile(item.id)}
                        className="p-2 text-orange-400 hover:bg-orange-400/10 rounded-lg transition-colors"
                      >
                        <Zap className="h-4 w-4" />
                      </motion.button>
                    )}
                  </div>
                  <button className="text-muted-foreground hover:text-foreground">
                    ⋯
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-background dark:bg-accent">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground dark:text-muted-foreground uppercase tracking-wider">
                    Naam
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground dark:text-muted-foreground uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground dark:text-muted-foreground uppercase tracking-wider">
                    Categorie
                  </th>
                  {aiMode && (
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground dark:text-muted-foreground uppercase tracking-wider">
                      AI Score
                    </th>
                  )}
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground dark:text-muted-foreground uppercase tracking-wider">
                    Grootte
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground dark:text-muted-foreground uppercase tracking-wider">
                    Aangemaakt
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground dark:text-muted-foreground uppercase tracking-wider">
                    Acties
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-accent divide-y divide-gray-200 dark:divide-gray-700">
                {filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-background dark:hover:bg-accent">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-foreground dark:text-foreground">
                      <div className="flex items-center gap-2">
                        {item.aiInsights?.aiGenerated && (
                          <Bot className="h-4 w-4 text-primary" />
                        )}
                        {item.name}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary text-primary dark:bg-primary dark:text-primary">
                        {item.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground dark:text-foreground">
                      {item.category}
                    </td>
                    {aiMode && (
                      <td className="px-6 py-4 whitespace-nowrap">
                        {item.aiInsights ? (
                          <div className="flex items-center gap-1">
                            <Star className="h-3 w-3 text-primary" />
                            <span className="text-sm font-medium text-primary">
                              {Math.round(item.aiInsights.qualityScore * 100)}%
                            </span>
                          </div>
                        ) : (
                          <span className="text-sm text-muted-foreground">-</span>
                        )}
                      </td>
                    )}
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground dark:text-muted-foreground">
                      {item.size}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground dark:text-muted-foreground">
                      {new Date(item.createdDate).toLocaleDateString('nl-NL')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex items-center gap-2">
                        <button 
                          className="text-primary dark:text-primary hover:text-primary dark:hover:text-primary"
                          aria-label="Download file"
                          title="Download file"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                        {aiMode && item.aiInsights && (
                          <button 
                            onClick={() => handleOptimizeFile(item.id)}
                            className="text-orange-400 hover:text-orange-400"
                            aria-label="Optimize file"
                            title="Optimize file"
                          >
                            <Zap className="h-4 w-4" />
                          </button>
                        )}
                        <button className="text-muted-foreground dark:text-muted-foreground hover:text-muted-foreground dark:hover:text-muted-foreground">
                          ⋯
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}