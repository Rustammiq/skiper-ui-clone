"use client";
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card";
import { Search, FileText, Users, Euro, Clock, Filter, SortAsc, Bot, Sparkles, TrendingUp, MessageSquare, Lightbulb, Zap, Star, ArrowRight } from "lucide-react";
import { useState, useEffect, useMemo, useCallback, Suspense } from "react";
import { useTheme } from "../../../contexts/ThemeContext";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

function SearchPageContent() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SearchPageInner />
    </Suspense>
  );
}

function SearchPageInner() {
  const { theme } = useTheme();
  const searchParams = useSearchParams();
  const query = searchParams?.get('q') || '';
  const [searchQuery, setSearchQuery] = useState(query);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [searchMode, setSearchMode] = useState<'standard' | 'ai'>('ai');
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [trendingSearches, setTrendingSearches] = useState<string[]>([]);

  // Mock search results with AI-enhanced data
  const mockResults = useMemo(() => [
    {
      id: 1,
      type: 'offerte',
      title: 'Website Redesign Offerte',
      description: 'Complete website redesign voor Acme Corp',
      date: '2024-01-15',
      status: 'Actief',
      value: '€2,500',
      aiScore: 0.95,
      aiInsights: ['Hoge conversie kans', 'Klant heeft budget', 'Urgente deadline'],
      tags: ['webdesign', 'redesign', 'acme-corp'],
      related: ['John Smith', 'E-commerce Platform']
    },
    {
      id: 2,
      type: 'klant',
      title: 'John Smith',
      description: 'Contactpersoon bij Acme Corp',
      date: '2024-01-10',
      status: 'Actief',
      value: '€5,200',
      aiScore: 0.88,
      aiInsights: ['Actieve klant', 'Hoge waarde', 'Goede betalingsgeschiedenis'],
      tags: ['contactpersoon', 'acme-corp', 'hoog-waarde'],
      related: ['Website Redesign Offerte', 'Factuur #2024-001']
    },
    {
      id: 3,
      type: 'factuur',
      title: 'Factuur #2024-001',
      description: 'Website development services',
      date: '2024-01-08',
      status: 'Betaald',
      value: '€1,800',
      aiScore: 0.92,
      aiInsights: ['Op tijd betaald', 'Geen problemen', 'Standaard betaling'],
      tags: ['betaald', 'website', 'development'],
      related: ['John Smith', 'E-commerce Platform']
    },
    {
      id: 4,
      type: 'project',
      title: 'E-commerce Platform',
      description: 'Online shop development project',
      date: '2024-01-05',
      status: 'In Progress',
      value: '€8,500',
      aiScore: 0.85,
      aiInsights: ['Complex project', 'Goede voortgang', 'Risico op vertraging'],
      tags: ['e-commerce', 'development', 'in-progress'],
      related: ['John Smith', 'Website Redesign Offerte']
    }
  ], []);

  // AI-powered search suggestions
  const aiSearchSuggestions = useMemo(() => [
    'Offertes met hoge conversie kans',
    'Klanten die binnenkort contact nodig hebben',
    'Projecten met risico op vertraging',
    'Facturen die bijna vervallen',
    'Nieuwe leads uit de omgeving',
    'Optimalisatie kansen voor bestaande projecten'
  ], []);

  // Add to recent searches with useCallback to prevent infinite loops
  const addToRecentSearches = useCallback((query: string) => {
    setRecentSearches(prev => {
      if (query && !prev.includes(query)) {
        return [query, ...prev.slice(0, 4)];
      }
      return prev;
    });
  }, []);

  useEffect(() => {
    if (searchQuery) {
      setIsLoading(true);
      // Simulate AI-powered search
      setTimeout(() => {
        let filtered = mockResults;
        
        if (searchMode === 'ai') {
          // AI-powered semantic search
          filtered = mockResults.filter(item => 
            item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase())) ||
            item.aiInsights.some(insight => insight.toLowerCase().includes(searchQuery.toLowerCase()))
          ).sort((a, b) => b.aiScore - a.aiScore);
          
          // Generate AI suggestions based on search
          const suggestions = aiSearchSuggestions.filter(suggestion => 
            suggestion.toLowerCase().includes(searchQuery.toLowerCase()) ||
            searchQuery.toLowerCase().includes(suggestion.toLowerCase().split(' ')[0])
          ).slice(0, 3);
          setAiSuggestions(suggestions);
        } else {
          // Standard search
          filtered = mockResults.filter(item => 
            item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.description.toLowerCase().includes(searchQuery.toLowerCase())
          );
        }
        
        setSearchResults(filtered);
        setIsLoading(false);
        
        // Add to recent searches
        addToRecentSearches(searchQuery);
      }, searchMode === 'ai' ? 800 : 300);
    } else {
      setSearchResults([]);
      setAiSuggestions([]);
    }
  }, [searchQuery, searchMode, mockResults, addToRecentSearches]);

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'offerte': return <FileText className="h-4 w-4 text-primary" />;
      case 'klant': return <Users className="h-4 w-4 text-chart-2" />;
      case 'factuur': return <Euro className="h-4 w-4 text-yellow-400" />;
      case 'project': return <FileText className="h-4 w-4 text-purple-400" />;
      default: return <FileText className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Actief': return 'text-chart-2';
      case 'Betaald': return 'text-primary';
      case 'In Progress': return 'text-yellow-400';
      default: return 'text-muted-foreground';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-primary-white flex items-center gap-3">
            <Search className="h-8 w-8" />
            AI Zoeken
          </h1>
          <p className="text-secondary-white mt-1">
            Intelligente zoekfunctie met AI-powered suggesties en inzichten
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSearchMode(searchMode === 'ai' ? 'standard' : 'ai')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              searchMode === 'ai' 
                ? 'bg-primary text-white' 
                : 'bg-white/10 text-secondary-white hover:bg-white/20'
            }`}
          >
            <Bot className="h-4 w-4" />
            {searchMode === 'ai' ? 'AI Modus' : 'Standaard'}
          </button>
          <Filter className="h-4 w-4 text-secondary-white" />
          <SortAsc className="h-4 w-4 text-secondary-white" />
        </div>
      </div>

      {/* AI Search Input */}
      <Card className={`${theme === "dark" ? "bg-white/10 border-white/20" : "bg-white border-border"} backdrop-blur-md`}>
        <CardContent className="p-6">
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-secondary-white" />
              <input
                type="text"
                placeholder={searchMode === 'ai' ? "AI: Zoek met natuurlijke taal..." : "Zoek in offertes, klanten, facturen..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-lg border border-white/20 bg-white/10 text-foreground placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {searchMode === 'ai' && (
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  <Sparkles className="h-4 w-4 text-primary animate-pulse" />
                </div>
              )}
            </div>

            {/* AI Suggestions */}
            {searchMode === 'ai' && aiSuggestions.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-2"
              >
                <p className="text-sm text-secondary-white font-medium">AI Suggesties:</p>
                <div className="flex flex-wrap gap-2">
                  {aiSuggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => setSearchQuery(suggestion)}
                      className="flex items-center gap-1 px-3 py-1 bg-primary/20 text-primary rounded-full text-sm hover:bg-primary/30 transition-colors"
                    >
                      <Lightbulb className="h-3 w-3" />
                      {suggestion}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Recent Searches */}
            {!searchQuery && recentSearches.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm text-secondary-white font-medium">Recente zoekopdrachten:</p>
                <div className="flex flex-wrap gap-2">
                  {recentSearches.map((search, index) => (
                    <button
                      key={index}
                      onClick={() => setSearchQuery(search)}
                      className="px-3 py-1 bg-white/10 text-secondary-white rounded-full text-sm hover:bg-white/20 transition-colors"
                    >
                      {search}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Search Results */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="flex items-center gap-3">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <span className="text-secondary-white">
              {searchMode === 'ai' ? 'AI analyseert je zoekopdracht...' : 'Zoeken...'}
            </span>
          </div>
        </div>
      ) : searchQuery ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-primary-white">
                {searchResults.length} resultaten voor &quot;{searchQuery}&quot;
              </h2>
              {searchMode === 'ai' && (
                <p className="text-sm text-secondary-white mt-1">
                  AI-powered semantische zoekresultaten gesorteerd op relevantie
                </p>
              )}
            </div>
            {searchMode === 'ai' && searchResults.length > 0 && (
              <div className="flex items-center gap-2 text-sm text-primary">
                <Sparkles className="h-4 w-4" />
                <span>AI Gesorteerd</span>
              </div>
            )}
          </div>
          
          {searchResults.length > 0 ? (
            <div className="grid gap-4">
              {searchResults.map((result, index) => (
                <motion.div
                  key={result.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className={`${theme === "dark" ? "bg-white/10 border-white/20" : "bg-white border-border"} backdrop-blur-md hover:bg-white/15 transition-all cursor-pointer group`}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4 flex-1">
                          {getTypeIcon(result.type)}
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="text-lg font-semibold text-primary-white group-hover:text-primary transition-colors">
                                {result.title}
                              </h3>
                              {searchMode === 'ai' && result.aiScore && (
                                <div className="flex items-center gap-1 px-2 py-1 bg-primary/20 text-primary rounded-full text-xs">
                                  <Star className="h-3 w-3" />
                                  {Math.round(result.aiScore * 100)}% match
                                </div>
                              )}
                            </div>
                            <p className="text-secondary-white mb-3">
                              {result.description}
                            </p>
                            
                            {/* AI Insights */}
                            {searchMode === 'ai' && result.aiInsights && (
                              <div className="mb-3">
                                <div className="flex items-center gap-2 mb-2">
                                  <Bot className="h-4 w-4 text-primary" />
                                  <span className="text-sm font-medium text-primary">AI Inzichten:</span>
                                </div>
                                <div className="flex flex-wrap gap-1">
                                  {result.aiInsights.map((insight: string, idx: number) => (
                                    <span
                                      key={idx}
                                      className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full"
                                    >
                                      {insight}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Tags */}
                            {result.tags && (
                              <div className="flex flex-wrap gap-1 mb-3">
                                {result.tags.map((tag: string, idx: number) => (
                                  <span
                                    key={idx}
                                    className="px-2 py-1 bg-white/10 text-secondary-white text-xs rounded-full"
                                  >
                                    #{tag}
                                  </span>
                                ))}
                              </div>
                            )}

                            <div className="flex items-center gap-4 text-sm">
                              <div className="flex items-center gap-1">
                                <Clock className="h-3 w-3 text-secondary-white" />
                                <span className="text-secondary-white">{result.date}</span>
                              </div>
                              <span className={`font-medium ${getStatusColor(result.status)}`}>
                                {result.status}
                              </span>
                              <span className="text-secondary-white">
                                {result.value}
                              </span>
                            </div>

                            {/* Related Items */}
                            {result.related && result.related.length > 0 && (
                              <div className="mt-3 pt-3 border-t border-white/10">
                                <div className="flex items-center gap-2 mb-2">
                                  <MessageSquare className="h-4 w-4 text-secondary-white" />
                                  <span className="text-sm text-secondary-white">Gerelateerd:</span>
                                </div>
                                <div className="flex flex-wrap gap-1">
                                  {result.related.map((item: string, idx: number) => (
                                    <span
                                      key={idx}
                                      className="px-2 py-1 bg-white/5 text-secondary-white text-xs rounded hover:bg-white/10 transition-colors cursor-pointer"
                                    >
                                      {item}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                            aria-label="Bekijk details"
                            title="Bekijk details"
                          >
                            <ArrowRight className="h-4 w-4 text-secondary-white" />
                          </button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          ) : (
            <Card className={`${theme === "dark" ? "bg-white/10 border-white/20" : "bg-white border-border"} backdrop-blur-md`}>
              <CardContent className="p-12 text-center">
                <Search className="h-12 w-12 text-secondary-white mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-primary-white mb-2">
                  Geen resultaten gevonden
                </h3>
                <p className="text-secondary-white mb-4">
                  {searchMode === 'ai' 
                    ? 'Probeer een andere beschrijving of gebruik meer specifieke termen.'
                    : 'Probeer andere zoektermen of controleer de spelling.'
                  }
                </p>
                {searchMode === 'ai' && (
                  <div className="space-y-2">
                    <p className="text-sm text-secondary-white">AI Suggesties:</p>
                    <div className="flex flex-wrap gap-2 justify-center">
                      {aiSearchSuggestions.slice(0, 3).map((suggestion, index) => (
                        <button
                          key={index}
                          onClick={() => setSearchQuery(suggestion)}
                          className="px-3 py-1 bg-primary/20 text-primary rounded-full text-sm hover:bg-primary/30 transition-colors"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {/* AI Search Suggestions */}
          {searchMode === 'ai' && (
            <Card className={`${theme === "dark" ? "bg-gradient-to-r from-primary/20 to-blue-500/20 border-primary/30" : "bg-gradient-to-r from-primary/10 to-blue-500/10 border-primary/20"} backdrop-blur-md`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <Bot className="h-6 w-6 text-primary" />
                  <h3 className="text-lg font-semibold text-primary-white">AI Zoek Suggesties</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {aiSearchSuggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => setSearchQuery(suggestion)}
                      className="flex items-center gap-3 p-3 bg-white/10 hover:bg-white/20 rounded-lg transition-colors text-left group"
                    >
                      <Lightbulb className="h-4 w-4 text-primary group-hover:scale-110 transition-transform" />
                      <span className="text-secondary-white group-hover:text-primary-white transition-colors">
                        {suggestion}
                      </span>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Default State */}
          <Card className={`${theme === "dark" ? "bg-white/10 border-white/20" : "bg-white border-border"} backdrop-blur-md`}>
            <CardContent className="p-12 text-center">
              <Search className="h-12 w-12 text-secondary-white mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-primary-white mb-2">
                {searchMode === 'ai' ? 'AI Zoeken' : 'Zoek in je dashboard'}
              </h3>
              <p className="text-secondary-white">
                {searchMode === 'ai' 
                  ? 'Gebruik natuurlijke taal om te zoeken in je data met AI-powered semantische zoekfunctie.'
                  : 'Voer een zoekterm in om te zoeken in offertes, klanten, facturen en projecten.'
                }
              </p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

// Force dynamic rendering for pages that use search params
export const dynamic = 'force-dynamic';

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center h-64">
        <div className="text-muted-foreground">Loading search...</div>
      </div>
    }>
      <SearchPageContent />
    </Suspense>
  )
}

