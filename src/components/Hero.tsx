import React from 'react';
import { ArrowRight } from 'lucide-react';
import { HERO_METRICS } from '../data';
import { trackEvent } from '../lib/analytics';

interface HeroProps {
  onConsultClick: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onConsultClick }) => {
  return (
    <section
      id="hero"
      className="scroll-mt-16 pt-28 pb-16 lg:pt-36 lg:pb-20 bg-stone-50 border-b border-stone-200"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl space-y-6">
          <p className="text-sm font-medium text-blue-700">
            Partner Digital &amp; Data untuk Pemilik Usaha
          </p>

          <h1
            id="hero-headline"
            className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-stone-900 leading-[1.15]"
          >
            Urus Website, Data Excel, dan AI Bisnis Jadi Lebih Praktis.
          </h1>

          <p
            id="hero-subheadline"
            className="text-base sm:text-lg text-stone-600 leading-relaxed max-w-2xl"
          >
            Tidak perlu pusing istilah IT yang rumit. Kami bantu buatkan website toko, merapikan catatan data harian, menyajikan laporan omzet di HP, hingga membuat AI untuk klasifikasi, clustering, dan prediksi usaha Anda.
          </p>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-2">
            <button
              id="hero-cta-consult"
              type="button"
              onClick={() => {
                trackEvent('cta_click', {
                  button_name: 'Konsultasi Gratis',
                  location: 'hero',
                });
                onConsultClick();
              }}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg text-base font-semibold text-white bg-blue-700 hover:bg-blue-800 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              <span>Konsultasi Gratis</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <a
              id="hero-cta-services"
              href="#layanan"
              onClick={() => {
                trackEvent('cta_click', {
                  button_name: 'Lihat Daftar Layanan & Harga',
                  location: 'hero',
                });
              }}
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg text-base font-medium text-stone-700 hover:text-stone-900 bg-white border border-stone-300 hover:border-stone-400 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Lihat Daftar Layanan &amp; Harga</span>
            </a>
          </div>
        </div>

        {/* Full-Width Key Information Summary Strip */}
        <div className="mt-14 pt-8 border-t border-stone-200 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {HERO_METRICS.map((item) => (
            <div key={item.label} className="space-y-1">
              <div className="text-lg sm:text-xl font-bold text-stone-900 tabular-nums">
                {item.value}
              </div>
              <div className="text-xs sm:text-sm text-stone-600">
                {item.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
