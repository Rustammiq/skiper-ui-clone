'use client';

import { motion } from 'framer-motion';
import { ArrowLeft, Mail, MessageCircle, Phone } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';

export default function ContactPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const plan = searchParams.get('plan');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    message: '',
    plan: plan || 'general',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Here you would typically send the form data to your backend
    console.log('Contact form submitted:', formData);
    alert('Bedankt voor je bericht! We nemen zo snel mogelijk contact met je op.');
    router.push('/');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Header */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-[#e78a53]/20 to-transparent" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <motion.button
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={() => router.back()}
            className="flex items-center gap-2 text-white/60 hover:text-white transition-colors mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            Terug
          </motion.button>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
              Neem contact met ons op
            </h1>
            <p className="text-xl text-white/60 max-w-2xl mx-auto">
              {plan === 'enterprise' ?
                'Laten we praten over jouw Enterprise oplossing' :
                'We helpen je graag verder met jouw vragen'
              }
            </p>
          </motion.div>
        </div>
      </div>

      {/* Contact Form */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="grid lg:grid-cols-2 gap-12">
          {/* Contact Information */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-8"
          >
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">Contact informatie</h2>
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-[#e78a53]/20 rounded-lg flex items-center justify-center">
                    <Mail className="w-6 h-6 text-[#e78a53]" />
                  </div>
                  <div>
                    <p className="text-white font-medium">Email</p>
                    <p className="text-white/60">info@skiper.nl</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-[#e78a53]/20 rounded-lg flex items-center justify-center">
                    <Phone className="w-6 h-6 text-[#e78a53]" />
                  </div>
                  <div>
                    <p className="text-white font-medium">Telefoon</p>
                    <p className="text-white/60">+31 6 12345678</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-[#e78a53]/20 rounded-lg flex items-center justify-center">
                    <MessageCircle className="w-6 h-6 text-[#e78a53]" />
                  </div>
                  <div>
                    <p className="text-white font-medium">WhatsApp</p>
                    <p className="text-white/60">+31 6 12345678</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
              <h3 className="text-lg font-semibold text-white mb-4">Waarom kiezen voor Skiper?</h3>
              <ul className="space-y-3 text-white/80">
                <li className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-[#e78a53] rounded-full" />
                  AI-gedreven verkoop automatisering
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-[#e78a53] rounded-full" />
                  Volledige CRM integratie
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-[#e78a53] rounded-full" />
                  24/7 support en begeleiding
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-[#e78a53] rounded-full" />
                  Schaalbaar voor elke organisatie
                </li>
              </ul>
            </div>
          </motion.div>

          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white/5 rounded-2xl p-8 border border-white/10"
          >
            <h2 className="text-2xl font-bold text-white mb-6">Stuur ons een bericht</h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-white/80 mb-2">
                    Naam *
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-[#e78a53] focus:border-transparent"
                    placeholder="Jouw naam"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-white/80 mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-[#e78a53] focus:border-transparent"
                    placeholder="jouw@email.com"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="company" className="block text-sm font-medium text-white/80 mb-2">
                  Bedrijf
                </label>
                <input
                  type="text"
                  id="company"
                  name="company"
                  value={formData.company}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-[#e78a53] focus:border-transparent"
                  placeholder="Jouw bedrijf"
                />
              </div>

              <div>
                <label htmlFor="plan" className="block text-sm font-medium text-white/80 mb-2">
                  Plan interesse
                </label>
                <select
                  id="plan"
                  name="plan"
                  value={formData.plan}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#e78a53] focus:border-transparent"
                >
                  <option value="general">Algemene vraag</option>
                  <option value="starter">Starter Plan</option>
                  <option value="professional">Professional Plan</option>
                  <option value="enterprise">Enterprise Plan</option>
                </select>
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-medium text-white/80 mb-2">
                  Bericht *
                </label>
                <textarea
                  id="message"
                  name="message"
                  required
                  rows={4}
                  value={formData.message}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-[#e78a53] focus:border-transparent resize-none"
                  placeholder="Vertel ons hoe we je kunnen helpen..."
                />
              </div>

              <motion.button
                type="submit"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full bg-gradient-to-r from-[#e78a53] to-[#e78a53]/80 text-white py-3 px-6 rounded-lg font-medium hover:shadow-lg hover:shadow-[#e78a53]/25 transition-all duration-200"
              >
                Verstuur bericht
              </motion.button>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
