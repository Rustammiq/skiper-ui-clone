'use client';

import { useRef, useState } from 'react';
import { useTheme } from '../../../contexts/ThemeContext';
import { AlertCircle, Bot, Bug, CheckCircle, Code, Copy, Download, FileText, Lightbulb, MessageSquare, Play, Plus, RefreshCw, Rocket, Search, Shield, Star, Zap } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { toast } from 'sonner';

interface CodeSuggestion {
  id: string;
  type: 'generation' | 'review' | 'optimization' | 'bug-fix';
  title: string;
  description: string;
  code: string;
  confidence: number;
  language: string;
  timestamp: string;
}

interface CodeReview {
  id: string;
  severity: 'low' | 'medium' | 'high';
  type: 'bug' | 'performance' | 'security' | 'style';
  message: string;
  line: number;
  suggestion: string;
}

export default function AICodingPage() {
  const { theme } = useTheme();
  const [searchTerm, setSearchTerm] = useState('');
  const [codeInput, setCodeInput] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('javascript');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isReviewing, setIsReviewing] = useState(false);
  const [generatedCode, setGeneratedCode] = useState('');
  const [codeReview, setCodeReview] = useState<CodeReview[]>([]);
  const [suggestions, setSuggestions] = useState<CodeSuggestion[]>([]);
  const [activeTab, setActiveTab] = useState<'generate' | 'review' | 'optimize'>('generate');
  const codeEditorRef = useRef<HTMLTextAreaElement>(null);

  const aiFeatures = [
    {
      title: 'Code Generatie',
      description: 'Genereer code met AI op basis van natuurlijke taal',
      icon: <Code className="h-6 w-6" />,
      status: 'active',
      usage: '127 generaties vandaag',
    },
    {
      title: 'Code Review',
      description: 'Automatische code review met AI-analyse',
      icon: <Bot className="h-6 w-6" />,
      status: 'active',
      usage: '23 reviews vandaag',
    },
    {
      title: 'Smart Suggestions',
      description: 'AI-powered code suggesties en optimalisaties',
      icon: <Zap className="h-6 w-6" />,
      status: 'active',
      usage: '45 suggesties vandaag',
    },
    {
      title: 'Bug Detection',
      description: 'Automatische bug detectie en fixes',
      icon: <Bug className="h-6 w-6" />,
      status: 'active',
      usage: '8 bugs gevonden',
    },
    {
      title: 'Security Scan',
      description: 'Security vulnerabilities detectie',
      icon: <Shield className="h-6 w-6" />,
      status: 'active',
      usage: '3 issues gevonden',
    },
    {
      title: 'Performance Boost',
      description: 'Code optimalisatie voor betere performance',
      icon: <Rocket className="h-6 w-6" />,
      status: 'active',
      usage: '12 optimalisaties',
    },
  ];

  const generateCode = async() => {
    if (!codeInput.trim()) {
      toast.error('Voer een beschrijving in voor de code');
      return;
    }

    setIsGenerating(true);
    try {
      // Simulate AI code generation
      await new Promise(resolve => setTimeout(resolve, 2000));

      const mockCode = `// ${codeInput}
function ${codeInput.toLowerCase().replace(/\s+/g, '')}() {
  // AI-generated code based on: "${codeInput}"
  console.log('Hello from AI-generated code!');
  
  // Add your implementation here
  return {
    success: true,
    message: 'Code generated successfully'
  };
}

export default ${codeInput.toLowerCase().replace(/\s+/g, '')};`;

      setGeneratedCode(mockCode);
      toast.success('Code gegenereerd met AI!');
    } catch (error) {
      toast.error('Fout bij het genereren van code');
    } finally {
      setIsGenerating(false);
    }
  };

  const reviewCode = async() => {
    if (!codeInput.trim()) {
      toast.error('Voer code in om te reviewen');
      return;
    }

    setIsReviewing(true);
    try {
      // Simulate AI code review
      await new Promise(resolve => setTimeout(resolve, 1500));

      const mockReview: CodeReview[] = [
        {
          id: '1',
          severity: 'medium',
          type: 'performance',
          message: 'Consider using const instead of let for variables that don\'t change',
          line: 3,
          suggestion: 'Use const for immutable variables',
        },
        {
          id: '2',
          severity: 'low',
          type: 'style',
          message: 'Add JSDoc comments for better documentation',
          line: 1,
          suggestion: 'Add /** */ comments above functions',
        },
      ];

      setCodeReview(mockReview);
      toast.success('Code review voltooid!');
    } catch (error) {
      toast.error('Fout bij code review');
    } finally {
      setIsReviewing(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Code gekopieerd naar clipboard!');
  };

  return (
    <div className="min-h-screen space-y-8 p-6 bg-background">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div className="flex-1 min-w-0">
          <h1 className="text-3xl font-bold text-foreground dark:text-foreground mb-2">
            AI Coding Assistant
          </h1>
          <p className="text-muted-foreground dark:text-muted-foreground">
            Gebruik AI om je code te verbeteren, genereren en optimaliseren
          </p>
        </div>

        <div className="flex items-center gap-3 flex-1 sm:flex-none">
          <div className="relative flex-1 min-w-0 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Zoek AI functies..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-border dark:border-border rounded-lg bg-white dark:bg-accent focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
          </div>

          <button className="bg-primary hover:bg-primary/90 text-foreground inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Nieuwe Prompt</span>
            <span className="sm:hidden">Nieuw</span>
          </button>
        </div>
      </div>

      {/* AI Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {aiFeatures.map((feature, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white dark:bg-accent rounded-lg border border-border dark:border-border p-6 hover:shadow-md transition-all hover:scale-105"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-primary dark:bg-primary rounded-lg">
                {feature.icon}
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-foreground dark:text-foreground">
                  {feature.title}
                </h3>
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                  feature.status === 'active' ?
                    'bg-chart-2 text-chart-2 dark:bg-chart-2 dark:text-chart-2' :
                    'bg-background text-muted-foreground dark:bg-muted dark:text-muted-foreground'
                }`}>
                  {feature.status === 'active' ? 'Actief' : 'Binnenkort'}
                </span>
              </div>
            </div>
            <p className="text-muted-foreground dark:text-muted-foreground mb-3">
              {feature.description}
            </p>
            <div className="text-sm text-primary dark:text-primary font-medium mb-3">
              {feature.usage}
            </div>
            <button className="text-primary dark:text-primary hover:text-primary dark:hover:text-primary text-sm font-medium">
              Gebruiken →
            </button>
          </motion.div>
        ))}
      </div>

      {/* AI Code Editor */}
      <div className="bg-white dark:bg-accent rounded-lg border border-border dark:border-border overflow-hidden">
        <div className="border-b border-border dark:border-border p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-foreground dark:text-foreground">
              AI Code Assistant
            </h2>
            <div className="flex items-center gap-2">
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="px-3 py-1 border border-border dark:border-border rounded-lg bg-white dark:bg-accent text-sm"
                aria-label="Selecteer programmeertaal"
              >
                <option value="javascript">JavaScript</option>
                <option value="typescript">TypeScript</option>
                <option value="python">Python</option>
                <option value="java">Java</option>
                <option value="cpp">C++</option>
              </select>
            </div>
          </div>
        </div>

        <div className="p-6">
          {/* Tab Navigation */}
          <div className="flex space-x-1 mb-6">
            {[
              { id: 'generate', label: 'Code Genereren', icon: <Code className="h-4 w-4" /> },
              { id: 'review', label: 'Code Review', icon: <Bot className="h-4 w-4" /> },
              { id: 'optimize', label: 'Optimaliseren', icon: <Zap className="h-4 w-4" /> },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === tab.id ?
                    'bg-primary text-white' :
                    'text-muted-foreground hover:text-foreground hover:bg-accent'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          {/* Input Area */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground dark:text-foreground mb-2">
                {activeTab === 'generate' ? 'Beschrijf wat je wilt genereren:' :
                  activeTab === 'review' ? 'Plak je code hier voor review:' :
                    'Plak je code hier voor optimalisatie:'}
              </label>
              <textarea
                ref={codeEditorRef}
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                placeholder={
                  activeTab === 'generate' ? 'Bijv: "Maak een React component voor een login formulier"' :
                    activeTab === 'review' ? 'Plak je code hier...' :
                      'Plak je code hier voor optimalisatie...'
                }
                className="w-full h-32 px-3 py-2 border border-border dark:border-border rounded-lg bg-white dark:bg-accent text-foreground placeholder-gray-400 focus:ring-2 focus:ring-primary focus:border-transparent resize-none font-mono text-sm"
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={activeTab === 'generate' ? generateCode : activeTab === 'review' ? reviewCode : generateCode}
                disabled={isGenerating || isReviewing || !codeInput.trim()}
                className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 disabled:bg-primary/50 text-white rounded-lg font-medium transition-colors"
              >
                {isGenerating || isReviewing ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
                {isGenerating ? 'Genereren...' : isReviewing ? 'Reviewen...' :
                  activeTab === 'generate' ? 'Code Genereren' :
                    activeTab === 'review' ? 'Code Reviewen' : 'Optimaliseren'}
              </button>

              {generatedCode && (
                <button
                  onClick={() => copyToClipboard(generatedCode)}
                  className="flex items-center gap-2 px-4 py-2 bg-accent hover:bg-accent/80 text-foreground rounded-lg font-medium transition-colors"
                >
                  <Copy className="h-4 w-4" />
                  Kopiëren
                </button>
              )}
            </div>
          </div>

          {/* Generated Code Output */}
          {generatedCode && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6"
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold text-foreground dark:text-foreground">
                  AI Gegenereerde Code
                </h3>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-chart-2 font-medium">95% confidence</span>
                  <button
                    onClick={() => copyToClipboard(generatedCode)}
                    className="p-2 hover:bg-accent rounded-lg transition-colors"
                    aria-label="Kopieer code"
                    title="Kopieer code"
                  >
                    <Copy className="h-4 w-4 text-muted-foreground" />
                  </button>
                </div>
              </div>
              <div className="bg-background dark:bg-muted rounded-lg p-4 border border-border dark:border-border">
                <pre className="text-sm text-foreground dark:text-foreground overflow-x-auto">
                  <code>{generatedCode}</code>
                </pre>
              </div>
            </motion.div>
          )}

          {/* Code Review Results */}
          {codeReview.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6"
            >
              <h3 className="text-lg font-semibold text-foreground dark:text-foreground mb-3">
                Code Review Resultaten
              </h3>
              <div className="space-y-3">
                {codeReview.map((review) => (
                  <div
                    key={review.id}
                    className={`p-4 rounded-lg border-l-4 ${
                      review.severity === 'high' ? 'border-red-500 bg-red-50 dark:bg-red-900/20' :
                        review.severity === 'medium' ? 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20' :
                          'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {review.severity === 'high' ? (
                        <AlertCircle className="h-5 w-5 text-red-500 mt-0.5" />
                      ) : review.severity === 'medium' ? (
                        <AlertCircle className="h-5 w-5 text-yellow-500 mt-0.5" />
                      ) : (
                        <CheckCircle className="h-5 w-5 text-blue-500 mt-0.5" />
                      )}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-foreground dark:text-foreground">
                            {review.message}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            Lijn {review.line}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {review.suggestion}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
