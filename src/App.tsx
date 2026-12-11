/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { MessageSquare } from 'lucide-react';
import { MotionConfig, motion } from 'motion/react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ServicesSection } from './components/ServicesSection';
import { WhyUsSection } from './components/WhyUsSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { ScrollProgressBar } from './components/motion/MotionPrimitives';
import { ServiceId, ServiceSelection } from './types';
import { AGENCY_INFO } from './data';
import { initAnalytics, trackPageView, setupScrollDepthTracking, trackEvent } from './lib/analytics';

export default function App() {
  const [serviceSelection, setServiceSelection] = useState<ServiceSelection | null>(null);

  useEffect(() => {
    initAnalytics();
    trackPageView();
    const cleanupScroll = setupScrollDepthTracking();

    if (typeof window !== 'undefined' && window.location.protocol === 'https:') {
      const origin = window.location.origin;
      const fullUrl = `${origin}${window.location.pathname}`;
      const ogImageUrl = `${origin}/og-thumbnail.jpg`;
      const ogSquareUrl = `${origin}/og-thumbnail-square.jpg`;

      const setAttr = (selector: string, attr: string, value: string) => {
        const el = document.querySelector(selector);
        if (el) el.setAttribute(attr, value);
      };

      setAttr('link[rel="canonical"]', 'href', fullUrl);
      setAttr('meta[property="og:url"]', 'content', fullUrl);
      setAttr('meta[name="twitter:url"]', 'content', fullUrl);
      setAttr('meta[name="thumbnail"]', 'content', ogSquareUrl);
      setAttr('meta[name="twitter:image"]', 'content', ogImageUrl);

      const ogImages = document.querySelectorAll('meta[property="og:image"]');
      const ogSecureImages = document.querySelectorAll('meta[property="og:image:secure_url"]');
      if (ogImages[0]) ogImages[0].setAttribute('content', ogImageUrl);
      if (ogImages[1]) ogImages[1].setAttribute('content', ogSquareUrl);
      if (ogSecureImages[0]) ogSecureImages[0].setAttribute('content', ogImageUrl);
      if (ogSecureImages[1]) ogSecureImages[1].setAttribute('content', ogSquareUrl);
    }

    return () => {
      cleanupScroll();
    };
  }, []);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleConsultClick = () => {
    scrollToSection('kontak');
  };

  const handleSelectService = (serviceId: ServiceId | 'all', note?: string) => {
    setServiceSelection((prev) => ({
      serviceId,
      note,
      seq: (prev?.seq ?? 0) + 1,
    }));
    scrollToSection('kontak');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-stone-50 text-stone-900 flex flex-col font-sans selection:bg-blue-700 selection:text-white relative overflow-x-clip">
        {/* Top Navbar */}
        <Navbar onConsultClick={handleConsultClick} />

        {/* Subtle Reading Progress Bar */}
        <ScrollProgressBar />

        {/* Main Content Sections */}
        <main className="flex-1">
          {/* 1. Hero Section */}
          <Hero onConsultClick={handleConsultClick} />

          {/* 2. Services & Pricing Section */}
          <ServicesSection onSelectService={handleSelectService} />

          {/* 3. Why Us & Simple Workflow Section */}
          <WhyUsSection onConsultClick={handleConsultClick} />

          {/* 4. Contact & Consultation Section */}
          <ContactSection serviceSelection={serviceSelection} />
        </main>

        {/* Floating WhatsApp Quick Consultation Action Button */}
        <motion.aside
          id="floating-whatsapp-container"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-6 right-6 z-40 hidden sm:block"
        >
          <a
            id="floating-whatsapp-button"
            href={`https://wa.me/${AGENCY_INFO.whatsappNumber}?text=${encodeURIComponent(
              'Halo Nexora, saya ingin tanya-tanya mengenai layanan website atau perapian data untuk usaha saya.'
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackEvent('whatsapp_click', {
                button_name: 'Chat WhatsApp Floating',
                location: 'floating_button',
              })
            }
            className="inline-flex items-center gap-2 px-4 py-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold shadow-md transition-all hover:-translate-y-0.5"
            aria-label="Chat Cepat via WhatsApp"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Chat WhatsApp</span>
          </a>
        </motion.aside>

        {/* Footer */}
        <Footer />
      </div>
    </MotionConfig>
  );
}
