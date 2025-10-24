'use client';

import { motion } from 'framer-motion';
import { Check, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

const pricingPlans = [
  {
    name: 'Starter',
    price: 'Gratis',
    description: 'Perfect voor kleine bedrijven die willen starten met CRM',
    features: [
      'Tot 100 contacten',
      'Basis CRM functies',
      'Email integratie',
      'Mobiele app',
      'Community support',
      'Basis rapportages',
    ],
    popular: false,
    cta: 'Start Gratis Trial',
    trialInfo: 'Geen creditcard vereist',
  },
  {
    name: 'Professional',
    monthlyPrice: 39,
    annualPrice: 29,
    description: 'Voor groeiende bedrijven met AI-gedreven verkoop automatisering',
    features: [
      'Tot 1000 contacten',
      'AI-sales agents (24/7)',
      'Geautomatiseerde workflows',
      'Customer intelligence',
      'Alle integraties (200+ tools)',
      '24/7 Nederlandse support',
      'Geavanceerde rapportages',
      'WhatsApp & LinkedIn automatisering',
    ],
    popular: true,
    cta: 'Start Gratis Trial',
    trialInfo: 'Geen creditcard vereist',
    savings: 'Bespaar €120/jaar',
  },
  {
    name: 'Enterprise',
    monthlyPrice: 99,
    annualPrice: 79,
    description: 'Voor grote organisaties met volledige AI-automatisering en custom oplossingen',
    features: [
      'Onbeperkte contacten',
      'Alle Professional features',
      'Custom AI modellen',
      'White-label oplossing',
      'Dedicated account manager',
      'API toegang',
    ],
    popular: false,
    cta: 'Plan Gratis Consult',
    trialInfo: 'Gratis setup (normaal €500)',
  },
];

export function PricingSection() {
  const [isAnnual, setIsAnnual] = useState(false);
  const router = useRouter();

  const handlePlanClick = (planName: string, cta: string) => {
    switch (planName) {
      case 'Starter':
        // Redirect to signup page for free plan
        router.push('/signup?plan=starter');
        break;
      case 'Professional':
        // Redirect to signup page for professional plan with trial
        router.push('/signup?plan=professional&trial=true');
        break;
      case 'Enterprise':
        // Redirect to contact/sales page
        router.push('/contact?plan=enterprise');
        break;
      default:
        console.log(`Clicked on ${planName}: ${cta}`);
    }
  };

  return (
    <section className="relative py-24 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm mb-6"
          >
            <Sparkles className="w-4 h-4 text-[#e78a53]" />
            <span className="text-sm font-medium text-white/80">Pricing</span>
          </motion.div>

          <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-white via-white to-white/60 bg-clip-text text-transparent mb-4">
            Kies je plan
          </h2>

          <p className="text-lg text-white/60 max-w-2xl mx-auto mb-8">
            Start vandaag nog met geautomatiseerde CRM. Upgrade wanneer je bedrijf groeit.
            <br />
            <span className="text-[#e78a53] font-medium">✓ 14 dagen gratis • ✓ Geen creditcard • ✓ Nederlandse support</span>
          </p>

          {/* Monthly/Annual Toggle */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="flex items-center justify-center gap-4 p-1 bg-white/5 rounded-full border border-white/10 backdrop-blur-sm w-fit mx-auto"
          >
            <button
              onClick={() => setIsAnnual(false)}
              className={`px-6 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                !isAnnual ? 'bg-[#e78a53] text-white shadow-lg' : 'text-white/60 hover:text-white/80'
              }`}
            >
              Maandelijks
            </button>
            <button
              onClick={() => setIsAnnual(true)}
              className={`px-6 py-2 rounded-full text-sm font-medium transition-all duration-200 relative ${
                isAnnual ? 'bg-[#e78a53] text-white shadow-lg' : 'text-white/60 hover:text-white/80'
              }`}
            >
              Jaarlijks
              <span className="absolute -top-2 -right-2 bg-green-500 text-white text-xs px-2 py-0.5 rounded-full">
                Bespaar 25%
              </span>
            </button>
          </motion.div>
        </motion.div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {pricingPlans.map((plan, index) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              whileHover={{ y: -5 }}
              className={`relative rounded-2xl p-8 backdrop-blur-sm border transition-all duration-300 ${
                plan.popular ?
                  'bg-gradient-to-b from-[#e78a53]/10 to-transparent border-[#e78a53]/30 shadow-lg shadow-[#e78a53]/10' :
                  'bg-white/5 border-white/10 hover:border-white/20'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="bg-gradient-to-r from-[#e78a53] to-[#e78a53]/80 text-white text-sm font-medium px-4 py-2 rounded-full">
                    Most Popular
                  </div>
                </div>
              )}

              <div className="text-center mb-8">
                <h3 className="text-xl font-bold text-white mb-2">{plan.name}</h3>
                <div className="flex items-baseline justify-center gap-1 mb-2">
                  {plan.price ? (
                    <span className="text-4xl font-bold text-white">{plan.price}</span>
                  ) : (
                    <>
                      <span className="text-4xl font-bold text-white">
                        €{isAnnual ? plan.annualPrice : plan.monthlyPrice}
                      </span>
                      <span className="text-white/60 text-lg">{isAnnual ? '/jaar' : '/maand'}</span>
                    </>
                  )}
                </div>
                <p className="text-white/60 text-sm">{plan.description}</p>
                {plan.trialInfo && (
                  <p className="text-[#e78a53] text-xs font-medium mt-2">{plan.trialInfo}</p>
                )}
                {plan.savings && (
                  <p className="text-green-400 text-xs font-medium mt-1">{plan.savings}</p>
                )}
              </div>

              <ul className="space-y-4 mb-8">
                {plan.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex items-center gap-3">
                    <Check className="w-5 h-5 text-[#e78a53] flex-shrink-0" />
                    <span className="text-white/80 text-sm">{feature}</span>
                  </li>
                ))}
              </ul>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handlePlanClick(plan.name, plan.cta)}
                className={`w-full py-3 px-6 rounded-lg font-medium transition-all duration-200 ${
                  plan.popular ?
                    'bg-gradient-to-r from-[#e78a53] to-[#e78a53]/80 text-white shadow-lg shadow-[#e78a53]/25 hover:shadow-[#e78a53]/40' :
                    'bg-white/10 text-white border border-white/20 hover:bg-white/20'
                }`}
              >
                {plan.cta}
              </motion.button>
            </motion.div>
          ))}
        </div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="text-center mt-16"
        >
          <p className="text-white/60 mb-4">Need a custom solution? We're here to help.</p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => router.push('/contact')}
            className="text-[#e78a53] hover:text-[#e78a53]/80 font-medium transition-colors"
          >
            Contact onze sales team →
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
}
