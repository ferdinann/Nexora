import React from 'react';
import { Home, MessageSquare, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { AGENCY_INFO } from '../data';
import { trackEvent } from '../lib/analytics';

interface NotFoundPageProps {
  onGoHome: (targetHash?: string) => void;
  requestedPath?: string;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({
  onGoHome,
  requestedPath,
}) => {
  return (
    <section
      id="not-found-page"
      className="pt-28 pb-16 sm:pt-36 sm:pb-24 bg-stone-50 min-h-[75vh] flex items-center"
    >
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-xl bg-white border border-stone-200 p-6 sm:p-10 lg:p-12 space-y-6"
        >
          {/* Clean Unboxed Editorial Metadata */}
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-medium text-stone-500 tabular-nums">
            <span className="text-blue-700 font-bold">404</span>
            <span aria-hidden="true">·</span>
            <span>Halaman Tidak Ditemukan</span>
            {requestedPath && (
              <>
                <span aria-hidden="true">·</span>
                <span className="truncate max-w-[200px] sm:max-w-xs text-stone-400">
                  {requestedPath}
                </span>
              </>
            )}
          </div>

          <div className="space-y-3">
            <h1
              id="not-found-heading"
              className="text-2xl sm:text-4xl font-extrabold tracking-tight text-stone-900 leading-tight"
            >
              Maaf, Halaman Ini Tidak Tersedia
            </h1>
            <p className="text-sm sm:text-base text-stone-600 leading-relaxed max-w-xl">
              Alamat tautan yang Anda buka mungkin salah ketik, sudah dipindahkan, atau tidak lagi tersedia. Silakan kembali ke beranda untuk melihat layanan website, data bisnis, dan AI Nexora.
            </p>
          </div>

          {/* Primary Back to Home CTA + Secondary WhatsApp Option */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2">
            <motion.a
              id="btn-back-home-404"
              href="/"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => {
                e.preventDefault();
                trackEvent('navigation_click', {
                  nav_label: 'Kembali ke Beranda',
                  target_section: '/',
                  location: '404_page',
                });
                onGoHome();
              }}
              className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-sm sm:text-base font-semibold text-white bg-blue-700 hover:bg-blue-800 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              <Home className="w-4 h-4 shrink-0" />
              <span>Kembali ke Beranda</span>
            </motion.a>

            <a
              id="btn-whatsapp-404"
              href={`https://wa.me/${AGENCY_INFO.whatsappNumber}?text=${encodeURIComponent(
                'Halo Nexora, saya membuka tautan yang tidak ditemukan dan ingin bertanya tentang layanan Anda.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                trackEvent('whatsapp_click', {
                  button_name: 'Tanya via WhatsApp',
                  location: '404_page',
                });
              }}
              className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-sm sm:text-base font-medium text-stone-700 hover:text-stone-900 bg-white border border-stone-300 hover:border-stone-400 transition-colors"
            >
              <MessageSquare className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>Tanya via WhatsApp</span>
            </a>
          </div>

          {/* Helpful Section Shortcuts */}
          <div className="pt-6 border-t border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm">
            <span className="text-stone-500 font-medium">Atau langsung buka bagian:</span>
            <div className="flex flex-wrap items-center gap-4">
              {[
                { label: 'Daftar Layanan', hash: '#layanan' },
                { label: 'Cara Kerja', hash: '#keunggulan' },
                { label: 'Konsultasi Gratis', hash: '#kontak' },
              ].map((item) => (
                <a
                  key={item.hash}
                  href={`/${item.hash}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onGoHome(item.hash);
                  }}
                  className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:text-blue-800 hover:underline underline-offset-4 transition-colors"
                >
                  <span>{item.label}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
