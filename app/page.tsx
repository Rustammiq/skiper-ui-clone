import Hero from '@/components/home/hero';
import Features from '@/components/features';
import { PricingSection } from '@/components/pricing-section';
import { TestimonialsSection } from '@/components/testimonials';
import { FAQSection } from '@/components/faq-section';
import { StickyFooter } from '@/components/sticky-footer';

export default function Home() {
  return (
    <div className="min-h-screen bg-black">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-zinc-900 via-black to-zinc-900" />

      {/* Decorative elements */}
      <div className="absolute top-20 right-20 w-72 h-72 bg-[#e78a53]/10 rounded-full blur-3xl" />
      <div className="absolute bottom-20 left-20 w-96 h-96 bg-[#e78a53]/5 rounded-full blur-3xl" />

      <main className="relative z-10 min-h-screen">
        <Hero />
        <Features />
        <PricingSection />
        <TestimonialsSection />
        <FAQSection />
        <StickyFooter />
      </main>
    </div>
  );
}
