'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';
import { ArrowLeft, Pause, Play, RotateCcw } from 'lucide-react';
import Link from 'next/link';

export default function DemoPage() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  const demoSteps = [
    {
      title: 'AI-Agent Identificeert Prospects',
      description: 'Onze AI scant automatisch LinkedIn, websites en databases om potentiële klanten te vinden.',
      action: 'AI-agent vindt 15 nieuwe prospects',
      time: '2 minuten',
    },
    {
      title: 'Automatische Outreach',
      description: 'De AI verstuurt gepersonaliseerde berichten via email, LinkedIn en WhatsApp.',
      action: '12 berichten verstuurd',
      time: '5 minuten',
    },
    {
      title: 'Gesprek Voeren',
      description: 'AI-agent voert natuurlijke gesprekken en beantwoordt vragen van prospects.',
      action: '3 gesprekken gevoerd',
      time: '15 minuten',
    },
    {
      title: 'Deal Sluiten',
      description: 'De AI onderhandelt voorwaarden en sluit deals af zonder tussenkomst.',
      action: '2 deals gesloten',
      time: '8 minuten',
    },
    {
      title: 'CRM Update',
      description: 'Alle informatie wordt automatisch bijgewerkt in je CRM systeem.',
      action: 'CRM bijgewerkt',
      time: '1 minuut',
    },
  ];

  const handlePlay = () => {
    setIsPlaying(true);
    let step = 0;
    const interval = setInterval(() => {
      step++;
      setCurrentStep(step);
      if (step >= demoSteps.length) {
        clearInterval(interval);
        setIsPlaying(false);
        setCurrentStep(0);
      }
    }, 3000);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentStep(0);
  };

  return (
    <div className="min-h-screen bg-black">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-zinc-900 via-black to-zinc-900" />

      {/* Decorative elements */}
      <div className="absolute top-20 right-20 w-72 h-72 bg-[#e78a53]/10 rounded-full blur-3xl" />
      <div className="absolute bottom-20 left-20 w-96 h-96 bg-[#e78a53]/5 rounded-full blur-3xl" />

      <main className="relative z-10 min-h-screen">
        <div className="container mx-auto px-4 py-24">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-12"
          >
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-white/60 hover:text-white transition-colors mb-8"
            >
              <ArrowLeft className="w-4 h-4" />
              Terug naar homepage
            </Link>

            <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">
              Zie Skiper CRM in actie
            </h1>
            <p className="text-xl text-white/60 max-w-2xl">
              Bekijk hoe onze AI-agents automatisch prospects vinden, gesprekken voeren en deals sluiten.
            </p>
          </motion.div>

          {/* Demo Controls */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex items-center gap-4 mb-12"
          >
            <button
              onClick={handlePlay}
              disabled={isPlaying}
              className="flex items-center gap-2 px-6 py-3 bg-[#e78a53] text-white rounded-lg font-medium hover:bg-[#e78a53]/80 transition-colors disabled:opacity-50"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isPlaying ? 'Demo loopt...' : 'Start Demo'}
            </button>

            <button
              onClick={handleReset}
              className="flex items-center gap-2 px-6 py-3 bg-white/10 text-white rounded-lg font-medium hover:bg-white/20 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
          </motion.div>

          {/* Demo Steps */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {demoSteps.map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className={`relative rounded-xl border-2 p-6 transition-all duration-500 ${
                  currentStep === index ?
                    'border-[#e78a53] bg-[#e78a53]/10 shadow-lg shadow-[#e78a53]/20' :
                    'border-white/10 bg-white/5'
                }`}
              >
                {currentStep === index && (
                  <motion.div
                    className="absolute -top-2 -right-2 w-6 h-6 bg-[#e78a53] rounded-full flex items-center justify-center"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                  </motion.div>
                )}

                <div className="mb-4">
                  <h3 className="text-lg font-semibold text-white mb-2">{step.title}</h3>
                  <p className="text-white/60 text-sm mb-3">{step.description}</p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-white/40">Actie:</span>
                    <span className="text-[#e78a53] font-medium">{step.action}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-white/40">Tijd:</span>
                    <span className="text-white/60">{step.time}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Results Summary */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="mt-16 text-center"
          >
            <div className="bg-gradient-to-r from-[#e78a53]/10 to-transparent border border-[#e78a53]/20 rounded-xl p-8 max-w-2xl mx-auto">
              <h3 className="text-2xl font-bold text-white mb-4">Demo Resultaten</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div>
                  <div className="text-3xl font-bold text-[#e78a53]">15</div>
                  <div className="text-white/60 text-sm">Prospects</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-[#e78a53]">12</div>
                  <div className="text-white/60 text-sm">Berichten</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-[#e78a53]">3</div>
                  <div className="text-white/60 text-sm">Gesprekken</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-[#e78a53]">2</div>
                  <div className="text-white/60 text-sm">Deals</div>
                </div>
              </div>
              <p className="text-white/60 text-sm mt-4">
                Dit alles gebeurde automatisch in slechts 31 minuten, zonder tussenkomst van je team.
              </p>
            </div>
          </motion.div>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1.0 }}
            className="text-center mt-12"
          >
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 px-8 py-4 bg-[#e78a53] text-white rounded-lg font-medium hover:bg-[#e78a53]/80 transition-colors text-lg"
            >
              Start je Gratis Trial
            </Link>
            <p className="text-white/60 text-sm mt-4">
              Geen creditcard vereist • 14 dagen volledig gratis
            </p>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
