import React, { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { trackEvent } from '../lib/analytics';

interface NavbarProps {
  onConsultClick: () => void;
  onNavigateSection?: (sectionHash: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onConsultClick, onNavigateSection }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const navLinks = [
    { label: 'Beranda', href: '#hero' },
    { label: 'Layanan', href: '#layanan' },
    { label: 'Cara Kerja', href: '#keunggulan' },
    { label: 'Kontak', href: '#kontak' },
  ];

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string, label: string, location: string) => {
    trackEvent('navigation_click', {
      nav_label: label,
      target_section: href,
      location,
    });
    if (onNavigateSection) {
      e.preventDefault();
      onNavigateSection(href);
    }
  };

  return (
    <header
      id="main-navbar"
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-200 ${
        isScrolled
          ? 'bg-white/95 backdrop-blur-sm border-b border-stone-200'
          : 'bg-stone-50/95 border-b border-stone-200/70'
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          id="brand-logo"
          href="#hero"
          onClick={(e) => {
            setMobileMenuOpen(false);
            handleLinkClick(e, '#hero', 'Brand Logo', 'navbar');
          }}
          className="text-xl font-extrabold tracking-tight text-stone-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700 rounded"
        >
          Nexora
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav id="desktop-nav-links" className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={(e) => handleLinkClick(e, link.href, link.label, 'navbar')}
              className="text-sm font-medium text-stone-600 hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700 rounded"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="hidden md:flex items-center shrink-0">
          <button
            id="navbar-cta-button"
            type="button"
            onClick={() => {
              trackEvent('cta_click', {
                button_name: 'Konsultasi Gratis',
                location: 'navbar',
              });
              onConsultClick();
            }}
            className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            Konsultasi Gratis
          </button>
        </div>

        {/* Mobile Menu Toggle Button */}
        <button
          id="mobile-menu-toggle"
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-stone-700 hover:text-stone-900 hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-blue-700 cursor-pointer"
          aria-label={mobileMenuOpen ? 'Tutup Menu Navigasi' : 'Buka Menu Navigasi'}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-nav-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden bg-white border-b border-stone-200 shadow-lg px-4 py-4 space-y-2"
          >
            <nav className="flex flex-col space-y-1">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={(e) => {
                    setMobileMenuOpen(false);
                    handleLinkClick(e, link.href, link.label, 'mobile_navbar');
                  }}
                  className="min-h-[44px] flex items-center px-3 py-2.5 text-base font-medium text-stone-700 hover:text-stone-900 hover:bg-stone-50 rounded-lg transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <div className="pt-2 border-t border-stone-200">
              <button
                id="mobile-navbar-cta"
                type="button"
                onClick={() => {
                  trackEvent('cta_click', {
                    button_name: 'Konsultasi Gratis',
                    location: 'mobile_navbar',
                  });
                  setMobileMenuOpen(false);
                  onConsultClick();
                }}
                className="w-full min-h-[46px] py-3 px-4 text-base font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
              >
                Konsultasi Gratis
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
