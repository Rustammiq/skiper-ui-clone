'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Check, X, CreditCard, Bot, Brain, TrendingUp, AlertTriangle, Lightbulb, Zap, Star, DollarSign, BarChart3, Target, Clock, ArrowUp, ArrowDown, Sparkles } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'sonner'
import { logger } from '../../../lib/logger'

interface AiInsights {
  costOptimization: {
    potentialSavings: number;
    recommendations: string[];
    confidence: number;
  };
  usageAnalytics: {
    currentUsage: number;
    projectedUsage: number;
    peakUsage: number;
    averageUsage: number;
    trends: Array<{
      month: string;
      usage: number;
      cost: number;
    }>;
  };
  recommendations: Array<{
    type: string;
    title: string;
    description: string;
    potentialSavings: number;
    priority: 'high' | 'medium' | 'low';
  }>;
  riskAssessment: {
    overageRisk: number;
    budgetBurnRate: number;
    upgradeProbability: number;
  };
}

export default function BillingPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [aiMode, setAiMode] = useState(false)
  const [aiInsights, setAiInsights] = useState<AiInsights | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  
  // Mock subscription data - in real app this would come from your database
  const subscription = {
    plan: 'Professional',
    status: 'active',
    currentPeriodEnd: '2024-02-15',
    amount: 79,
    currency: 'EUR',
    interval: 'month'
  }

  // AI-powered billing insights
  const mockAiInsights = {
    costOptimization: {
      potentialSavings: 23.50,
      recommendations: [
        'Switch to annual billing for 15% discount',
        'Optimize AI usage to reduce overage charges',
        'Consider downgrading unused features'
      ],
      confidence: 0.87
    },
    usageAnalytics: {
      currentUsage: 78,
      projectedUsage: 85,
      peakUsage: 92,
      averageUsage: 72,
      trends: [
        { month: 'Jan', usage: 65, cost: 65 },
        { month: 'Feb', usage: 72, cost: 72 },
        { month: 'Mar', usage: 78, cost: 78 },
        { month: 'Apr', usage: 85, cost: 85 }
      ]
    },
    recommendations: [
      {
        type: 'cost_saving',
        title: 'Switch to Annual Billing',
        description: 'Save €142.20 per year by switching to annual billing',
        potentialSavings: 142.20,
        priority: 'high' as const
      },
      {
        type: 'feature_optimization',
        title: 'Optimize AI Usage',
        description: 'Reduce AI API calls by 15% to stay within limits',
        potentialSavings: 45.50,
        priority: 'medium' as const
      },
      {
        type: 'plan_upgrade',
        title: 'Consider Enterprise Plan',
        description: 'Your usage patterns suggest Enterprise plan benefits',
        potentialSavings: 0,
        priority: 'high' as const
      }
    ],
    riskAssessment: {
      overageRisk: 0.15,
      budgetBurnRate: 0.08,
      upgradeProbability: 0.65
    }
  }

  useEffect(() => {
    if (aiMode) {
      setAiInsights(mockAiInsights)
    }
  }, [aiMode])

  const handleAiAnalysis = async () => {
    setIsAnalyzing(true)
    // Simulate AI analysis
    await new Promise(resolve => setTimeout(resolve, 2000))
    setIsAnalyzing(false)
    setAiInsights(mockAiInsights)
    toast.success('AI analysis completed! Found 3 optimization opportunities.', { duration: 3000 })
  }

  const handleOptimizeCosts = () => {
    toast.success('Applying cost optimizations...', { duration: 2000 })
  }

  const handleUpgrade = async (planName: string) => {
    setIsLoading(true)
    
    try {
      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          priceId: `price_${planName.toLowerCase()}`,
          customerEmail: 'user@example.com', // In real app, get from auth context
          planName: planName,
        }),
      })

      const { sessionId } = await response.json()
      
      // Redirect to Stripe Checkout
      const stripe = (window as any).Stripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY)
      await stripe.redirectToCheckout({ sessionId })
    } catch (error) {
      console.error('Error creating checkout session:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancel = async () => {
    if (confirm('Weet je zeker dat je je abonnement wilt opzeggen?')) {
      // In real app, call your API to cancel subscription
      logger.info('Canceling subscription...', 'billing')
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-2xl font-bold text-foreground">Billing & Abonnement</h1>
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
                <p className="text-muted-foreground">
                  {aiMode 
                    ? 'AI-powered cost optimization and usage analytics' 
                    : 'Beheer je abonnement en betalingen'
                  }
                </p>
              </div>
              <div className="flex items-center gap-3">
                {aiMode && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleAiAnalysis}
                    disabled={isAnalyzing}
                    className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg font-medium transition-all disabled:opacity-50"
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
                )}
                <Link
                  href="/dashboard"
                  className="text-primary hover:text-primary font-medium"
                >
                  ← Terug naar Dashboard
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* AI Insights Overview */}
        {aiMode && aiInsights && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 grid grid-cols-1 md:grid-cols-4 gap-6"
          >
            {/* Cost Optimization */}
            <div className="bg-white rounded-lg border border-border p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-chart-2/20 rounded-lg">
                  <DollarSign className="h-5 w-5 text-chart-2" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Potential Savings</h3>
                  <p className="text-sm text-muted-foreground">AI Analysis</p>
                </div>
              </div>
              <div className="text-2xl font-bold text-chart-2 mb-2">
                €{aiInsights.costOptimization.potentialSavings}
              </div>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Star className="h-3 w-3" />
                <span>{Math.round(aiInsights.costOptimization.confidence * 100)}% confidence</span>
              </div>
            </div>

            {/* Usage Analytics */}
            <div className="bg-white rounded-lg border border-border p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-primary/20 rounded-lg">
                  <BarChart3 className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Current Usage</h3>
                  <p className="text-sm text-muted-foreground">This month</p>
                </div>
              </div>
              <div className="text-2xl font-bold text-primary mb-2">
                {aiInsights.usageAnalytics.currentUsage}%
              </div>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <TrendingUp className="h-3 w-3" />
                <span>+{aiInsights.usageAnalytics.currentUsage - aiInsights.usageAnalytics.averageUsage}% vs avg</span>
              </div>
            </div>

            {/* Risk Assessment */}
            <div className="bg-white rounded-lg border border-border p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-orange-500/20 rounded-lg">
                  <AlertTriangle className="h-5 w-5 text-orange-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Overage Risk</h3>
                  <p className="text-sm text-muted-foreground">This month</p>
                </div>
              </div>
              <div className="text-2xl font-bold text-orange-500 mb-2">
                {Math.round(aiInsights.riskAssessment.overageRisk * 100)}%
              </div>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Clock className="h-3 w-3" />
                <span>Low risk</span>
              </div>
            </div>

            {/* Upgrade Probability */}
            <div className="bg-white rounded-lg border border-border p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-purple-500/20 rounded-lg">
                  <Target className="h-5 w-5 text-purple-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Upgrade Probability</h3>
                  <p className="text-sm text-muted-foreground">Next 30 days</p>
                </div>
              </div>
              <div className="text-2xl font-bold text-purple-500 mb-2">
                {Math.round(aiInsights.riskAssessment.upgradeProbability * 100)}%
              </div>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <ArrowUp className="h-3 w-3" />
                <span>High potential</span>
              </div>
            </div>
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Current Plan */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm border border-border p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-foreground">Huidig Abonnement</h2>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  subscription.status === 'active' 
                    ? 'bg-chart-2 text-chart-2' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {subscription.status === 'active' ? 'Actief' : 'Inactief'}
                </span>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between py-3 border-b border-border">
                  <span className="text-muted-foreground">Plan</span>
                  <span className="font-medium text-foreground">{subscription.plan}</span>
                </div>
                <div className="flex items-center justify-between py-3 border-b border-border">
                  <span className="text-muted-foreground">Prijs</span>
                  <span className="font-medium text-foreground">
                    €{subscription.amount}/{subscription.interval === 'month' ? 'maand' : 'jaar'}
                  </span>
                </div>
                <div className="flex items-center justify-between py-3 border-b border-border">
                  <span className="text-muted-foreground">Volgende factuur</span>
                  <span className="font-medium text-foreground">
                    {new Date(subscription.currentPeriodEnd).toLocaleDateString('nl-NL')}
                  </span>
                </div>
                <div className="flex items-center justify-between py-3">
                  <span className="text-muted-foreground">Status</span>
                  <span className="font-medium text-foreground">
                    {subscription.status === 'active' ? 'Actief' : 'Inactief'}
                  </span>
                </div>
              </div>

              <div className="mt-6 flex space-x-4">
                <button
                  onClick={() => handleUpgrade('Enterprise')}
                  disabled={isLoading}
                  className="px-4 py-2 bg-primary text-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
                >
                  {isLoading ? 'Bezig...' : 'Upgraden'}
                </button>
                <button
                  onClick={handleCancel}
                  className="px-4 py-2 bg-red-600 text-foreground rounded-lg hover:bg-red-700 transition-colors"
                >
                  Opzeggen
                </button>
              </div>
            </div>

            {/* Payment Methods */}
            <div className="bg-white rounded-lg shadow-sm border border-border p-6 mt-6">
              <h2 className="text-lg font-semibold text-foreground mb-6">Betaalmethoden</h2>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                  <div className="flex items-center">
                    <CreditCard className="w-8 h-8 text-muted-foreground mr-3" />
                    <div>
                      <p className="font-medium text-foreground">**** **** **** 4242</p>
                      <p className="text-sm text-muted-foreground">Vervalt 12/25</p>
                    </div>
                  </div>
                  <span className="px-2 py-1 bg-chart-2 text-chart-2 text-sm rounded-full">
                    Standaard
                  </span>
                </div>
                
                <button className="w-full p-4 border-2 border-dashed border-border rounded-lg text-muted-foreground hover:border-border transition-colors">
                  + Nieuwe betaalmethode toevoegen
                </button>
              </div>
            </div>
          </div>

          {/* AI Recommendations */}
          {aiMode && aiInsights && (
            <div className="mb-6">
              <div className="bg-white rounded-lg shadow-sm border border-border p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Brain className="h-5 w-5 text-primary" />
                  <h2 className="text-lg font-semibold text-foreground">AI Recommendations</h2>
                </div>
                
                <div className="space-y-4">
                  {aiInsights.recommendations.map((rec: AiInsights['recommendations'][0], index: number) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="p-4 border border-border rounded-lg hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-lg ${
                          rec.priority === 'high' ? 'bg-chart-2/20' :
                          rec.priority === 'medium' ? 'bg-orange-500/20' : 'bg-gray-500/20'
                        }`}>
                          {rec.type === 'cost_saving' && <DollarSign className="h-4 w-4 text-chart-2" />}
                          {rec.type === 'feature_optimization' && <Zap className="h-4 w-4 text-orange-500" />}
                          {rec.type === 'plan_upgrade' && <ArrowUp className="h-4 w-4 text-purple-500" />}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-medium text-foreground mb-1">{rec.title}</h3>
                          <p className="text-sm text-muted-foreground mb-2">{rec.description}</p>
                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-1">
                              <span className="text-xs text-muted-foreground">Priority:</span>
                              <span className={`text-xs font-medium ${
                                rec.priority === 'high' ? 'text-chart-2' :
                                rec.priority === 'medium' ? 'text-orange-500' : 'text-gray-500'
                              }`}>
                                {rec.priority}
                              </span>
                            </div>
                            <div className="flex items-center gap-1">
                              <span className="text-xs text-muted-foreground">Savings:</span>
                              <span className={`text-xs font-medium ${
                                rec.potentialSavings > 100 ? 'text-chart-2' :
                                rec.potentialSavings > 50 ? 'text-orange-500' : 'text-gray-500'
                              }`}>
                                €{rec.potentialSavings.toFixed(2)}
                              </span>
                            </div>
                          </div>
                        </div>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={handleOptimizeCosts}
                          className="px-3 py-1 bg-primary text-primary-foreground text-xs rounded-lg hover:bg-primary/90 transition-colors"
                        >
                          Apply
                        </motion.button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Available Plans */}
          <div>
            <div className="bg-white rounded-lg shadow-sm border border-border p-6">
              <h2 className="text-lg font-semibold text-foreground mb-6">Beschikbare Plannen</h2>
              
              <div className="space-y-4">
                <div className="border border-border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium text-foreground">Starter</h3>
                    <span className="text-sm text-muted-foreground">€29/maand</span>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">Perfect voor kleine bedrijven</p>
                  <div className="space-y-2">
                    <div className="flex items-center text-sm">
                      <Check className="w-4 h-4 text-chart-2 mr-2" />
                      <span className="text-muted-foreground">100 offertes/maand</span>
                    </div>
                    <div className="flex items-center text-sm">
                      <Check className="w-4 h-4 text-chart-2 mr-2" />
                      <span className="text-muted-foreground">Basis CRM</span>
                    </div>
                    <div className="flex items-center text-sm">
                      <X className="w-4 h-4 text-red-500 mr-2" />
                      <span className="text-muted-foreground">Geen AI</span>
                    </div>
                  </div>
                </div>

                <div className="border border-primary rounded-lg p-4 bg-primary">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium text-foreground">Professional</h3>
                    <span className="text-sm text-muted-foreground">€79/maand</span>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">Ideal voor groeiende bedrijven</p>
                  <div className="space-y-2">
                    <div className="flex items-center text-sm">
                      <Check className="w-4 h-4 text-chart-2 mr-2" />
                      <span className="text-muted-foreground">Onbeperkte offertes</span>
                    </div>
                    <div className="flex items-center text-sm">
                      <Check className="w-4 h-4 text-chart-2 mr-2" />
                      <span className="text-muted-foreground">AI-suggesties</span>
                    </div>
                    <div className="flex items-center text-sm">
                      <Check className="w-4 h-4 text-chart-2 mr-2" />
                      <span className="text-muted-foreground">Automatisatie</span>
                    </div>
                  </div>
                  <span className="inline-block mt-3 px-2 py-1 bg-primary text-primary text-xs rounded-full">
                    Huidig plan
                  </span>
                </div>

                <div className="border border-border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium text-foreground">Enterprise</h3>
                    <span className="text-sm text-muted-foreground">€199/maand</span>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">Voor grote organisaties</p>
                  <div className="space-y-2">
                    <div className="flex items-center text-sm">
                      <Check className="w-4 h-4 text-chart-2 mr-2" />
                      <span className="text-muted-foreground">Alles van Pro</span>
                    </div>
                    <div className="flex items-center text-sm">
                      <Check className="w-4 h-4 text-chart-2 mr-2" />
                      <span className="text-muted-foreground">White-label</span>
                    </div>
                    <div className="flex items-center text-sm">
                      <Check className="w-4 h-4 text-chart-2 mr-2" />
                      <span className="text-muted-foreground">24/7 support</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Billing History */}
            <div className="bg-white rounded-lg shadow-sm border border-border p-6 mt-6">
              <h2 className="text-lg font-semibold text-foreground mb-6">Factuurgeschiedenis</h2>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="font-medium text-foreground">Professional Plan</p>
                    <p className="text-sm text-muted-foreground">15 januari 2024</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-foreground">€79,00</p>
                    <p className="text-sm text-chart-2">Betaald</p>
                  </div>
                </div>
                
                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="font-medium text-foreground">Professional Plan</p>
                    <p className="text-sm text-muted-foreground">15 december 2023</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-foreground">€79,00</p>
                    <p className="text-sm text-chart-2">Betaald</p>
                  </div>
                </div>
                
                <button className="w-full text-center text-primary hover:text-primary font-medium py-2">
                  Alle facturen bekijken
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
