/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { MessageSquare } from 'lucide-react';
import { MotionConfig, motion } from 'motion/react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ServicesSection } from './components/ServicesSection';
import { WhyUsSection } from './components/WhyUsSection';
import { ContactSection } from './components/ContactSection';
import { NotFoundPage } from './components/NotFoundPage';
import { Footer } from './components/Footer';
import { ScrollProgressBar } from './components/motion/MotionPrimitives';
import { ServiceId, ServiceSelection } from './types';
import { AGENCY_INFO } from './data';
import { initAnalytics, trackPageView, setupScrollDepthTracking, trackEvent } from './lib/analytics';

const DEFAULT_TITLE = 'Nexora – Jasa Website, Data Bisnis & AI Praktis';
const NOT_FOUND_TITLE = '404 – Halaman Tidak Ditemukan | Nexora';

function isHomePathname(pathname: string): boolean {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  return normalized === '/' || normalized === '/index.html';
}

export default function App() {
  const [serviceSelection, setServiceSelection] = useState<ServiceSelection | null>(null);
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );

  const isNotFound = !isHomePathname(pathname);

  useEffect(() => {
    initAnalytics();
    trackPageView();
    const cleanupScroll = setupScrollDepthTracking();

    if (typeof window !== 'undefined' && window.location.protocol === 'https:') {
      const origin = window.location.origin;
      const fullUrl = `${origin}${window.location.pathname}`;
      const ogImageUrl = `${origin}/thumbnail.jpg`;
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
      setAttr('meta[property="og:image"]', 'content', ogImageUrl);
      setAttr('meta[property="og:image:secure_url"]', 'content', ogImageUrl);
    }

    const handlePopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);

    return () => {
      cleanupScroll();
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.title = isNotFound ? NOT_FOUND_TITLE : DEFAULT_TITLE;
  }, [isNotFound]);

  const scrollToSection = useCallback((sectionId: string) => {
    const cleanId = sectionId.replace(/^#/, '');
    const el = document.getElementById(cleanId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const navigateHome = useCallback(
    (targetHash?: string) => {
      const cleanId = targetHash ? targetHash.replace(/^#/, '') : '';
      const nextUrl = cleanId ? `/#${cleanId}` : '/';

      if (typeof window !== 'undefined') {
        window.history.pushState({}, '', nextUrl);
        setPathname('/');
      }

      if (cleanId) {
        window.setTimeout(() => {
          scrollToSection(cleanId);
        }, 60);
      } else if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [scrollToSection]
  );

  const handleConsultClick = () => {
    if (isNotFound) {
      navigateHome('#kontak');
    } else {
      scrollToSection('kontak');
    }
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
        <Navbar
          onConsultClick={handleConsultClick}
          onNavigateSection={isNotFound ? navigateHome : undefined}
        />

        {/* Subtle Reading Progress Bar */}
        {!isNotFound && <ScrollProgressBar />}

        {/* Main Content */}
        <main className="flex-1">
          {isNotFound ? (
            <NotFoundPage onGoHome={navigateHome} requestedPath={pathname} />
          ) : (
            <>
              {/* 1. Hero Section */}
              <Hero onConsultClick={handleConsultClick} />

              {/* 2. Services & Pricing Section */}
              <ServicesSection onSelectService={handleSelectService} />

              {/* 3. Why Us & Simple Workflow Section */}
              <WhyUsSection onConsultClick={handleConsultClick} />

              {/* 4. Contact & Consultation Section */}
              <ContactSection serviceSelection={serviceSelection} />
            </>
          )}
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
        <Footer onNavigateSection={isNotFound ? navigateHome : undefined} />
      </div>
    </MotionConfig>
  );
}
