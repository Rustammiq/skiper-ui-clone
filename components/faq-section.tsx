'use client';

import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

export function FAQSection() {
  const [openItems, setOpenItems] = useState<number[]>([]);

  const toggleItem = (index: number) => {
    setOpenItems((prev) => (prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]));
  };

  const faqs = [
    {
      question: 'Hoe werkt de AI-sales agent precies?',
      answer:
        'Onze AI-agent analyseert automatisch LinkedIn, websites en databases om potentiële klanten te vinden. Vervolgens verstuurt het gepersonaliseerde berichten, voert gesprekken en sluit deals af zonder tussenkomst van je team. De agent leert van elke interactie en wordt steeds slimmer.',
    },
    {
      question: 'Kan ik het CRM integreren met mijn bestaande tools?',
      answer:
        'Ja! Skiper CRM integreert naadloos met meer dan 200 populaire tools zoals Gmail, Slack, LinkedIn, WhatsApp, Zapier, Mollie en alle belangrijke Nederlandse bedrijfssoftware. Setup duurt minder dan 5 minuten en je data wordt automatisch gesynchroniseerd.',
    },
    {
      question: 'Is mijn klantdata veilig en AVG-compliant?',
      answer:
        'Absoluut. We zijn volledig AVG-compliant en gebruiken enterprise-grade beveiliging. Je data wordt versleuteld opgeslagen in Nederlandse datacenters en we hebben ISO 27001 certificering. We voldoen aan alle Nederlandse privacy wetgeving.',
    },
    {
      question: 'Hoeveel tijd bespaar ik met geautomatiseerde workflows?',
      answer:
        'Onze Nederlandse klanten besparen gemiddeld 15-20 uur per week op administratieve taken. De AI-agents werken 24/7, dus je mist nooit meer een verkoopkans. Veel klanten zien hun verkoop met 200-300% toenemen binnen 3 maanden.',
    },
    {
      question: 'Kan ik het uitproberen voordat ik betaal?',
      answer:
        'Ja! Je krijgt 14 dagen volledig gratis toegang tot alle Professional features. Geen creditcard vereist, geen verborgen kosten. Je kunt direct beginnen met het importeren van je klantdata en het opzetten van workflows. Onze Nederlandse support helpt je graag opstarten.',
    },
    {
      question: 'Wat kost het om te starten?',
      answer:
        'Je kunt gratis beginnen met ons Starter plan (tot 100 contacten). Het Professional plan kost €39/maand (€29/jaar) en geeft je toegang tot alle AI-features. Voor grote bedrijven hebben we Enterprise oplossingen vanaf €99/maand. Alle prijzen zijn inclusief BTW.',
    },
  ];

  return (
    <section id="faq" className="relative overflow-hidden pb-120 pt-24">
      {/* Background blur effects */}
      <div className="bg-primary/20 absolute top-1/2 -right-20 z-[-1] h-64 w-64 rounded-full opacity-80 blur-3xl"></div>
      <div className="bg-primary/20 absolute top-1/2 -left-20 z-[-1] h-64 w-64 rounded-full opacity-80 blur-3xl"></div>

      <div className="z-10 container mx-auto px-4">
        <motion.div
          className="flex justify-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <div className="border-primary/40 text-primary inline-flex items-center gap-2 rounded-full border px-3 py-1 uppercase">
            <span>✶</span>
            <span className="text-sm">Faqs</span>
          </div>
        </motion.div>

        <motion.h2
          className="mx-auto mt-6 max-w-xl text-center text-4xl font-medium md:text-[54px] md:leading-[60px]"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          viewport={{ once: true }}
        >
          Questions? We've got{' '}
          <span className="bg-gradient-to-b from-foreground via-rose-200 to-primary bg-clip-text text-transparent">
            answers
          </span>
        </motion.h2>

        <div className="mx-auto mt-12 flex max-w-xl flex-col gap-6">
          {faqs.map((faq, index) => (
            <motion.div
              key={index}
              className="from-secondary/40 to-secondary/10 rounded-2xl border border-white/10 bg-gradient-to-b p-6 shadow-[0px_2px_0px_0px_rgba(255,255,255,0.1)_inset] transition-all duration-300 hover:border-white/20 cursor-pointer"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => toggleItem(index)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  toggleItem(index);
                }
              }}
              {...(index === faqs.length - 1 && { 'data-faq': faq.question })}
            >
              <div className="flex items-start justify-between">
                <h3 className="m-0 font-medium pr-4">{faq.question}</h3>
                <motion.div
                  animate={{ rotate: openItems.includes(index) ? 180 : 0 }}
                  transition={{ duration: 0.3, ease: 'easeInOut' }}
                  className=""
                >
                  {openItems.includes(index) ? (
                    <Minus className="text-primary flex-shrink-0 transition duration-300" size={24} />
                  ) : (
                    <Plus className="text-primary flex-shrink-0 transition duration-300" size={24} />
                  )}
                </motion.div>
              </div>
              <AnimatePresence>
                {openItems.includes(index) && (
                  <motion.div
                    className="mt-4 text-muted-foreground leading-relaxed overflow-hidden"
                    initial={{ opacity: 0, height: 0, marginTop: 0 }}
                    animate={{ opacity: 1, height: 'auto', marginTop: 16 }}
                    exit={{ opacity: 0, height: 0, marginTop: 0 }}
                    transition={{
                      duration: 0.4,
                      ease: 'easeInOut',
                      opacity: { duration: 0.2 },
                    }}
                  >
                    {faq.answer}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
