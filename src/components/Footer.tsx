import React from 'react';
import { Mail, Phone, MessageSquare, Linkedin, Github } from 'lucide-react';
import { AGENCY_INFO } from '../data';
import { trackEvent } from '../lib/analytics';

export const Footer: React.FC = () => {
  return (
    <footer id="main-footer" className="bg-stone-50 border-t border-stone-200 text-stone-600">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Col 1: Brand & Mission */}
          <div className="lg:col-span-4 space-y-3">
            <a
              href="#hero"
              onClick={() => {
                trackEvent('navigation_click', {
                  target: '#hero',
                  label: 'Brand Logo Footer',
                  location: 'footer',
                });
              }}
              className="inline-block text-xl font-extrabold tracking-tight text-stone-900"
            >
              Nexora
            </a>

            <p className="text-sm text-stone-600 leading-relaxed max-w-sm">
              Partner praktis untuk pembuatan website usaha, jasa perapian data Excel, laporan penjualan di HP, dan pembuatan AI untuk klasifikasi, clustering, serta prediksi.
            </p>
          </div>

          {/* Col 2: Layanan */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-sm font-bold text-stone-900">
              Pilihan Layanan
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href="#layanan"
                  onClick={() =>
                    trackEvent('navigation_click', {
                      target: '#layanan',
                      label: 'Jasa Data Entry & Rapikan Data',
                      location: 'footer_services',
                    })
                  }
                  className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors"
                >
                  Jasa Data Entry &amp; Rapikan Data
                </a>
              </li>
              <li>
                <a
                  href="#layanan"
                  onClick={() =>
                    trackEvent('navigation_click', {
                      target: '#layanan',
                      label: 'Pembuatan Website Usaha',
                      location: 'footer_services',
                    })
                  }
                  className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors"
                >
                  Pembuatan Website Usaha
                </a>
              </li>
              <li>
                <a
                  href="#layanan"
                  onClick={() =>
                    trackEvent('navigation_click', {
                      target: '#layanan',
                      label: 'Dashboard & Laporan Bisnis',
                      location: 'footer_services',
                    })
                  }
                  className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors"
                >
                  Dashboard &amp; Laporan HP
                </a>
              </li>
              <li>
                <a
                  href="#layanan"
                  onClick={() =>
                    trackEvent('navigation_click', {
                      target: '#layanan',
                      label: 'Penyortiran & Pelabelan Data',
                      location: 'footer_services',
                    })
                  }
                  className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors"
                >
                  Penyortiran &amp; Pelabelan Data
                </a>
              </li>
              <li>
                <a
                  href="#layanan"
                  onClick={() =>
                    trackEvent('navigation_click', {
                      target: '#layanan',
                      label: 'Jasa Pembuatan AI (Klasifikasi, Clustering & Prediksi)',
                      location: 'footer_services',
                    })
                  }
                  className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors"
                >
                  AI Klasifikasi, Clustering &amp; Prediksi
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3: Navigasi Halaman (No Portfolio) */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-sm font-bold text-stone-900">
              Navigasi
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href="#hero"
                  onClick={() =>
                    trackEvent('navigation_click', {
                      target: '#hero',
                      label: 'Beranda',
                      location: 'footer_quick_links',
                    })
                  }
                  className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors"
                >
                  Beranda
                </a>
              </li>
              <li>
                <a
                  href="#layanan"
                  onClick={() =>
                    trackEvent('navigation_click', {
                      target: '#layanan',
                      label: 'Daftar Layanan',
                      location: 'footer_quick_links',
                    })
                  }
                  className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors"
                >
                  Daftar Layanan
                </a>
              </li>
              <li>
                <a
                  href="#keunggulan"
                  onClick={() =>
                    trackEvent('navigation_click', {
                      target: '#keunggulan',
                      label: 'Cara Kerja',
                      location: 'footer_quick_links',
                    })
                  }
                  className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors"
                >
                  Cara Kerja
                </a>
              </li>
              <li>
                <a
                  href="#kontak"
                  onClick={() =>
                    trackEvent('navigation_click', {
                      target: '#kontak',
                      label: 'Kontak',
                      location: 'footer_quick_links',
                    })
                  }
                  className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors"
                >
                  Kontak
                </a>
              </li>
            </ul>
          </div>

          {/* Col 4: Kontak & Sosmed */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-sm font-bold text-stone-900">
              Hubungi Kami
            </h4>
            <div className="space-y-2 text-sm">
              <a
                href={`mailto:${AGENCY_INFO.email}`}
                onClick={() => {
                  trackEvent('email_click', {
                    location: 'footer',
                  });
                }}
                className="flex items-center gap-2 text-stone-700 hover:text-blue-700 transition-colors break-all"
              >
                <Mail className="w-4 h-4 text-blue-700 shrink-0" />
                <span>{AGENCY_INFO.email}</span>
              </a>

              <a
                href={`https://wa.me/${AGENCY_INFO.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  trackEvent('whatsapp_click', {
                    location: 'footer_phone_link',
                  });
                }}
                className="flex items-center gap-2 text-stone-700 hover:text-emerald-700 transition-colors tabular-nums"
              >
                <Phone className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>{AGENCY_INFO.phone}</span>
              </a>
            </div>

            <div className="pt-2 flex items-center gap-2.5">
              <a
                href={AGENCY_INFO.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  trackEvent('social_click', {
                    platform: 'linkedin',
                    location: 'footer',
                  });
                }}
                aria-label="LinkedIn"
                className="w-11 h-11 sm:w-9 sm:h-9 rounded-lg bg-white border border-stone-200 flex items-center justify-center text-stone-600 hover:text-blue-700 hover:border-blue-300 transition-colors cursor-pointer"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href={AGENCY_INFO.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  trackEvent('social_click', {
                    platform: 'github',
                    location: 'footer',
                  });
                }}
                aria-label="GitHub"
                className="w-11 h-11 sm:w-9 sm:h-9 rounded-lg bg-white border border-stone-200 flex items-center justify-center text-stone-600 hover:text-stone-900 hover:border-stone-400 transition-colors cursor-pointer"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href={`https://wa.me/${AGENCY_INFO.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  trackEvent('whatsapp_click', {
                    location: 'footer_social_icon',
                  });
                }}
                aria-label="WhatsApp"
                className="w-11 h-11 sm:w-9 sm:h-9 rounded-lg bg-white border border-stone-200 flex items-center justify-center text-stone-600 hover:text-emerald-700 hover:border-emerald-300 transition-colors cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 sm:mt-12 pt-6 border-t border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left text-xs text-stone-500">
          <p>&copy; 2026 Nexora. Seluruh hak cipta dilindungi.</p>
          <p>{AGENCY_INFO.location}</p>
        </div>
      </div>
    </footer>
  );
};
