import React from 'react';
import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { HERO_METRICS } from '../data';
import { trackEvent } from '../lib/analytics';
import { RoughHighlight } from './motion/RoughHighlight';
import { LottiePlayer } from './motion/LottiePlayer';
import {
  DATA_TIDY_LOTTIE,
  WORKFLOW_PULSE_LOTTIE,
  AI_PREDICTION_LOTTIE,
} from '../animations/lottieData';

interface HeroProps {
  onConsultClick: () => void;
}

const VISUAL_WORKFLOW_STEPS = [
  {
    code: '01',
    accentClass: 'text-blue-700',
    title: 'Data Rapi',
    description: 'Nota, PDF & catatan harian disusun otomatis ke Excel siap pakai',
    lottie: DATA_TIDY_LOTTIE,
  },
  {
    code: '02',
    accentClass: 'text-emerald-700',
    title: 'Grafik Laporan di HP',
    description: 'Pantau pemasukan, laba harian, dan barang terlaris dengan mudah',
    lottie: WORKFLOW_PULSE_LOTTIE,
  },
  {
    code: '03',
    accentClass: 'text-stone-900',
    title: 'Prediksi & Keputusan AI',
    description: 'Kelompokkan pelanggan serta perkirakan tren omzet & kebutuhan stok',
    lottie: AI_PREDICTION_LOTTIE,
  },
];

export const Hero: React.FC<HeroProps> = ({ onConsultClick }) => {
  return (
    <section
      id="hero"
      className="scroll-mt-16 pt-24 pb-12 sm:pt-28 sm:pb-16 lg:pt-32 lg:pb-20 bg-stone-50 border-b border-stone-200"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Column: Primary Copy & Single Dominant CTA */}
          <div className="lg:col-span-7 flex flex-col justify-center space-y-5 sm:space-y-6">
            <p className="text-sm font-medium text-blue-700">
              Partner Digital &amp; Data untuk Pemilik Usaha
            </p>

            <h1
              id="hero-headline"
              className="text-[1.75rem] leading-[1.25] sm:text-4xl sm:leading-[1.18] lg:text-5xl lg:leading-[1.15] font-extrabold tracking-tight text-stone-900"
            >
              Urus Website, Data Excel, dan{' '}
              <RoughHighlight
                type="highlight"
                color="rgba(219, 234, 254, 0.85)"
                padding={[1, 4]}
                delay={260}
                animationDuration={500}
              >
                AI Bisnis
              </RoughHighlight>{' '}
              Jadi{' '}
              <RoughHighlight
                type="underline"
                color="#047857"
                strokeWidth={2.5}
                padding={1}
                delay={520}
                animationDuration={550}
              >
                Lebih Praktis.
              </RoughHighlight>
            </h1>

            <p
              id="hero-subheadline"
              className="text-sm sm:text-base lg:text-lg text-stone-600 leading-relaxed max-w-2xl"
            >
              Tidak perlu pusing istilah IT yang rumit. Kami bantu buatkan website toko, merapikan catatan data harian, menyajikan laporan omzet di HP, hingga membuat AI untuk klasifikasi, clustering, dan prediksi usaha Anda.
            </p>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 pt-1">
              <motion.button
                id="hero-cta-consult"
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => {
                  trackEvent('cta_click', {
                    button_name: 'Konsultasi Gratis',
                    location: 'hero',
                  });
                  onConsultClick();
                }}
                className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-sm sm:text-base font-semibold text-white bg-blue-700 hover:bg-blue-800 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                <span>Konsultasi Gratis</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </motion.button>

              <a
                id="hero-cta-services"
                href="#layanan"
                onClick={() => {
                  trackEvent('cta_click', {
                    button_name: 'Lihat Daftar Layanan & Harga',
                    location: 'hero',
                  });
                }}
                className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-sm sm:text-base font-medium text-stone-700 hover:text-stone-900 bg-white border border-stone-300 hover:border-stone-400 transition-colors text-center"
              >
                <span>Lihat Daftar Layanan &amp; Harga</span>
              </a>
            </div>
          </div>

          {/* Right Column: Clear Visual Workflow (Data -> Dashboard -> AI Decision) */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="h-full rounded-xl bg-white border border-stone-200 p-5 sm:p-6 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-stone-200">
                <span className="text-xs font-semibold text-stone-900">
                  Alur Kerja Visual
                </span>
                <span className="text-xs font-medium text-blue-700">
                  Data ke Keputusan
                </span>
              </div>

              <div className="divide-y divide-stone-200">
                {VISUAL_WORKFLOW_STEPS.map((item) => (
                  <div
                    key={item.code}
                    className="py-3.5 first:pt-1 last:pb-1 flex items-center gap-3.5 sm:gap-4"
                  >
                    <div className="w-12 h-12 rounded-lg bg-stone-50 border border-stone-200/80 p-1.5 shrink-0 flex items-center justify-center">
                      <LottiePlayer
                        animationData={item.lottie}
                        className="w-full h-full"
                        fallback={
                          <span className={`text-xs font-bold tabular-nums ${item.accentClass}`}>
                            {item.code}
                          </span>
                        }
                      />
                    </div>

                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center gap-1.5 text-xs font-bold tabular-nums">
                        <span className={item.accentClass}>{item.code}</span>
                        <span className="text-stone-400" aria-hidden="true">·</span>
                        <span className="text-sm font-bold text-stone-900">
                          {item.title}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-stone-600 leading-snug">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-stone-200 flex items-center justify-between gap-2 text-xs text-stone-600">
                <span className="font-medium text-stone-500">Hasil untuk Anda:</span>
                <span className="font-semibold text-emerald-700 text-right">
                  Keputusan Bisnis Lebih Cepat &amp; Tepat
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-Width Key Information Summary Strip */}
        <div className="mt-10 sm:mt-14 pt-6 sm:pt-8 border-t border-stone-200 grid grid-cols-1 min-[380px]:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 lg:gap-8">
          {HERO_METRICS.map((item, idx) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, delay: 0.08 + idx * 0.04, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-1"
            >
              <div className="text-base sm:text-xl font-bold text-stone-900 tabular-nums">
                {item.value}
              </div>
              <div className="text-xs sm:text-sm text-stone-600">
                {item.label}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
