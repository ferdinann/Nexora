import React, { useState, useEffect, useRef } from 'react';
import { Check, ArrowRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { SERVICES_DATA } from '../data';
import { ServiceId } from '../types';
import { trackEvent } from '../lib/analytics';
import { RoughHighlight } from './motion/RoughHighlight';
import { LottiePlayer } from './motion/LottiePlayer';
import { WORKFLOW_PULSE_LOTTIE } from '../animations/lottieData';

interface ServicesSectionProps {
  onSelectService: (serviceId: ServiceId | 'all', note?: string) => void;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({ onSelectService }) => {
  const [activeTab, setActiveTab] = useState<'cards' | 'estimator'>('cards');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'data' | 'web' | 'ai'>('all');
  const sectionRef = useRef<HTMLElement>(null);
  const hasTrackedView = useRef(false);

  // Quick Estimator State
  const [estimatorType, setEstimatorType] = useState<ServiceId>('data-entry');
  const [scale, setScale] = useState<'mvp' | 'business' | 'enterprise'>('business');
  const [includeAI, setIncludeAI] = useState<boolean>(false);

  // Track service_view when section comes into viewport
  useEffect(() => {
    if (!sectionRef.current || hasTrackedView.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasTrackedView.current) {
            hasTrackedView.current = true;
            trackEvent('service_view', {
              section_name: 'layanan',
              services_available: SERVICES_DATA.map((s) => s.title).join(', '),
            });
          }
        });
      },
      { threshold: 0.2 }
    );

    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  const getEstimatedTimeline = () => {
    if (estimatorType === 'data-entry' || estimatorType === 'data-labeling') {
      if (scale === 'mvp') return '2 – 3 Hari Kerja';
      if (scale === 'business') return '4 – 7 Hari Kerja';
      return '1 – 2 Minggu';
    }
    if (scale === 'mvp') return '3 – 7 Hari Kerja';
    if (scale === 'business') return '2 – 3 Minggu';
    return '4 – 6 Minggu';
  };

  const getEstimatedRange = () => {
    let base = 200000;
    if (estimatorType === 'data-entry') base = 100000;
    if (estimatorType === 'data-labeling') base = 100000;
    if (estimatorType === 'web-dev') base = 200000;
    if (estimatorType === 'data-bi') base = 300000;
    if (estimatorType === 'ai-ml') base = 400000;

    if (scale === 'business') base *= 1.8;
    if (scale === 'enterprise') base *= 3.2;
    if (includeAI && estimatorType !== 'ai-ml') base += 400000;

    const formatRupiah = (amount: number) => {
      if (amount >= 1000000) {
        const jt = amount / 1000000;
        return `Rp ${Number.isInteger(jt) ? jt : jt.toFixed(1)} jt`;
      }
      return `Rp ${Math.round(amount / 1000)} rb`;
    };

    return `${formatRupiah(base)} – ${formatRupiah(base * 1.4)}`;
  };

  const getCategoryLabel = (cat: 'web' | 'data' | 'ai') => {
    if (cat === 'data') return 'Kelola Data';
    if (cat === 'web') return 'Website';
    return 'AI & Prediksi';
  };

  const filteredServices = SERVICES_DATA.filter((svc) => {
    if (selectedCategory === 'all') return true;
    return svc.category === selectedCategory;
  });

  return (
    <section
      id="layanan"
      ref={sectionRef}
      className="scroll-mt-16 py-12 sm:py-16 lg:py-24 bg-white border-b border-stone-200"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 sm:mb-10 pb-6 sm:pb-8 border-b border-stone-200">
          <div className="max-w-2xl space-y-2">
            <p className="text-sm font-medium text-blue-700">
              Daftar Layanan &amp; Biaya
            </p>
            <h2
              id="services-heading"
              className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-900 leading-snug"
            >
              Pilih Bantuan{' '}
              <RoughHighlight type="underline" color="#1D4ED8" strokeWidth={2.5} padding={1} delay={240}>
                Sesuai Kebutuhan
              </RoughHighlight>{' '}
              Usaha Anda
            </h2>
            <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
              Semua layanan dijelaskan dengan jelas—mulai dari apa yang dikerjakan, hasil yang Anda terima, hingga perkiraan biayanya.
            </p>
          </div>

          {/* Segmented Mode Switcher with Smooth Sliding Indicator */}
          <div className="w-full sm:w-auto grid grid-cols-2 sm:inline-flex items-center p-1 rounded-lg bg-stone-100 border border-stone-200 shrink-0">
            {[
              { id: 'cards', label: 'Daftar Layanan', mobileLabel: 'Daftar Layanan', event: 'daftar_layanan' },
              { id: 'estimator', label: 'Hitung Perkiraan Biaya', mobileLabel: 'Perkiraan Biaya', event: 'simulasi_biaya' },
            ].map((mode) => {
              const isActive = activeTab === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => {
                    trackEvent('tab_click', { tab_name: mode.event });
                    setActiveTab(mode.id as 'cards' | 'estimator');
                  }}
                  className={`relative min-h-[40px] px-3 sm:px-4 py-2 rounded-md text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer text-center ${
                    isActive ? 'text-stone-900' : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="services-mode-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-md bg-white shadow-sm"
                    />
                  )}
                  <span className="relative z-10 sm:hidden">{mode.mobileLabel}</span>
                  <span className="relative z-10 hidden sm:inline">{mode.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {/* View 1: Clean Numbered Services Grid */}
          {activeTab === 'cards' ? (
            <motion.div
              key="view-cards"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-8"
            >
              {/* Interactive Category Filter Bar */}
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
                {[
                  { id: 'all', label: `Semua (${SERVICES_DATA.length})` },
                  { id: 'data', label: 'Kelola Data' },
                  { id: 'web', label: 'Website Usaha' },
                  { id: 'ai', label: 'AI & Prediksi' },
                ].map((tab) => {
                  const isActive = selectedCategory === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSelectedCategory(tab.id as 'all' | 'data' | 'web' | 'ai')}
                      className={`relative min-h-[40px] px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer text-center ${
                        isActive
                          ? 'text-white'
                          : 'bg-stone-100 text-stone-600 hover:text-stone-900 hover:bg-stone-200/70'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="services-category-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-lg bg-stone-900"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Minimalist Editorial Grid */}
              <div
                id="services-grid"
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {filteredServices.map((service, index) => (
                  <motion.article
                    key={service.id}
                    id={`service-card-${service.id}`}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    whileHover={{ y: -3, transition: { duration: 0.16, delay: 0, ease: [0.16, 1, 0.3, 1] } }}
                    transition={{
                      duration: 0.32,
                      delay: index * 0.04,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="flex flex-col justify-between rounded-xl bg-stone-50/70 border border-stone-200 hover:border-stone-300 hover:shadow-sm transition-colors p-6"
                  >
                    <div className="space-y-4">
                      {/* Clean Editorial Metadata Line (No Pills) */}
                      <div className="flex items-center gap-2 text-xs font-medium text-stone-500 tabular-nums">
                        <span className="text-blue-700 font-bold">{service.code}</span>
                        <span aria-hidden="true">·</span>
                        <span>{getCategoryLabel(service.category)}</span>
                      </div>

                      <div>
                        <h3 className="text-lg font-bold text-stone-900 leading-snug">
                          {service.title}
                        </h3>
                        <p className="text-xs font-medium text-stone-500 mt-1">
                          {service.tagline}
                        </p>
                      </div>

                      <p className="text-sm text-stone-600 leading-relaxed">
                        {service.description}
                      </p>

                      {/* Concise Benefits List */}
                      <ul className="space-y-2 pt-3 border-t border-stone-200">
                        {service.highlights.map((highlight, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-stone-700">
                            <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                            <span>{highlight}</span>
                          </li>
                        ))}
                      </ul>

                      {/* Plain Deliverables Summary */}
                      <p className="text-xs text-stone-500 pt-2">
                        <span className="font-semibold text-stone-700">Hasil diterima:</span>{' '}
                        {service.deliverablesSummary}
                      </p>
                    </div>

                    {/* Price & Action Footer */}
                    <div className="mt-6 pt-4 border-t border-stone-200 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <span className="text-xs text-stone-500 block">Biaya</span>
                        <span className="text-base font-bold text-stone-900 tabular-nums">
                          {service.startingPrice}
                        </span>
                      </div>

                      <motion.button
                        id={`btn-select-service-${service.id}`}
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        onClick={() => {
                          trackEvent('service_click', {
                            service_id: service.id,
                            service_name: service.title,
                            starting_price: service.startingPrice,
                            location: 'services_card',
                          });
                          onSelectService(service.id);
                        }}
                        className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Pilih Layanan</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </motion.button>
                    </div>
                  </motion.article>
                ))}

                {/* Companion Card for Custom Bundle when showing all */}
                {selectedCategory === 'all' && (
                  <motion.article
                    id="service-card-bundle"
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    whileHover={{ y: -3, transition: { duration: 0.16, delay: 0, ease: [0.16, 1, 0.3, 1] } }}
                    transition={{ duration: 0.35, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="flex flex-col justify-between rounded-xl bg-stone-900 text-white p-6"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-xs font-medium text-stone-400 tabular-nums">
                        <span className="text-blue-400 font-bold">06</span>
                        <span aria-hidden="true">·</span>
                        <span>Paket Gabungan</span>
                      </div>

                      <div>
                        <h3 className="text-lg font-bold text-white leading-snug">
                          Belum Yakin Pilih yang Mana?
                        </h3>
                        <p className="text-xs font-medium text-stone-400 mt-1">
                          Ceritakan saja masalah usaha Anda terlebih dahulu
                        </p>
                      </div>

                      <p className="text-sm text-stone-300 leading-relaxed">
                        Anda bisa menggabungkan layanan sesuai kebutuhan—misalnya merapikan data Excel sekaligus dibuatkan laporan grafik atau website usaha.
                      </p>

                      <ul className="space-y-2 pt-3 border-t border-stone-800">
                        <li className="flex items-start gap-2 text-xs sm:text-sm text-stone-200">
                          <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          <span>Gratis tanya jawab sebelum memesan</span>
                        </li>
                        <li className="flex items-start gap-2 text-xs sm:text-sm text-stone-200">
                          <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          <span>Rekomendasi solusi sesuai anggaran Anda</span>
                        </li>
                      </ul>
                    </div>

                    <div className="mt-6 pt-4 border-t border-stone-800 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <span className="text-xs text-stone-400 block">Konsultasi</span>
                        <span className="text-base font-bold text-white inline-block mt-0.5">
                          <RoughHighlight
                            type="underline"
                            color="#34D399"
                            strokeWidth={2}
                            padding={1}
                            delay={420}
                          >
                            Gratis 100%
                          </RoughHighlight>
                        </span>
                      </div>

                      <motion.button
                        id="btn-select-service-all"
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        onClick={() => {
                          trackEvent('service_click', {
                            service_id: 'all',
                            service_name: 'Paket Gabungan / Konsultasi',
                            location: 'services_card',
                          });
                          onSelectService('all');
                        }}
                        className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold text-stone-900 bg-white hover:bg-stone-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Tanya Dulu</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </motion.button>
                    </div>
                  </motion.article>
                )}
              </div>
            </motion.div>
          ) : (
            /* View 2: Clean Cost Estimator */
            <motion.div
              key="view-estimator"
              id="services-estimator"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-xl bg-stone-50 border border-stone-200 p-4 sm:p-8"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                {/* Controls */}
                <div className="lg:col-span-7 space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-stone-900 mb-3">
                      1. Layanan apa yang Anda butuhkan?
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {[
                        { id: 'data-entry', label: 'Rapikan Data Entry (Mulai Rp 100 rb)' },
                        { id: 'web-dev', label: 'Pembuatan Website (Mulai Rp 200 rb)' },
                        { id: 'data-bi', label: 'Dashboard Laporan HP (Mulai Rp 300 rb)' },
                        { id: 'data-labeling', label: 'Sortir & Label Data (Mulai Rp 100 rb)' },
                        { id: 'ai-ml', label: 'Pembuatan AI Klasifikasi & Prediksi (Mulai Rp 400 rb)' },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            const nextId = opt.id as ServiceId;
                            setEstimatorType(nextId);
                            if (nextId === 'ai-ml') {
                              setIncludeAI(false);
                            }
                          }}
                          className={`px-4 py-3 rounded-lg text-xs sm:text-sm font-medium border text-left transition-colors cursor-pointer ${
                            estimatorType === opt.id
                              ? 'bg-blue-700 border-blue-700 text-white'
                              : 'bg-white border-stone-200 text-stone-700 hover:border-stone-400'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-stone-900 mb-3">
                      2. Seberapa besar skala kebutuhan Anda?
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {[
                        { id: 'mvp', label: 'Usaha Pemula / Kecil' },
                        { id: 'business', label: 'Usaha Berkembang' },
                        { id: 'enterprise', label: 'Banyak Cabang / Besar' },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setScale(opt.id as 'mvp' | 'business' | 'enterprise')}
                          className={`px-4 py-3 rounded-lg text-xs sm:text-sm font-medium border text-center transition-colors cursor-pointer ${
                            scale === opt.id
                              ? 'bg-blue-700 border-blue-700 text-white'
                              : 'bg-white border-stone-200 text-stone-700 hover:border-stone-400'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {estimatorType !== 'ai-ml' && (
                    <div>
                      <label className="flex items-start gap-3 cursor-pointer p-4 rounded-lg bg-white border border-stone-200 hover:border-stone-300">
                        <input
                          type="checkbox"
                          checked={includeAI}
                          onChange={(e) => setIncludeAI(e.target.checked)}
                          className="mt-0.5 w-4 h-4 rounded text-blue-700 focus:ring-blue-700 border-stone-300 cursor-pointer"
                        />
                        <div className="text-xs sm:text-sm">
                          <span className="text-stone-900 font-semibold block">
                            Tambahkan Fitur AI Klasifikasi / Prediksi (+Rp 400 rb)
                          </span>
                          <span className="text-stone-600">
                            Membantu mengelompokkan pelanggan atau memperkirakan tren penjualan &amp; stok secara otomatis
                          </span>
                        </div>
                      </label>
                    </div>
                  )}
                </div>

                {/* Output Summary */}
                <div className="lg:col-span-5 rounded-xl bg-white border border-stone-200 p-6 flex flex-col justify-between">
                  <div className="space-y-5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="text-xs font-semibold text-blue-700">
                        Perkiraan Biaya &amp; Waktu
                      </div>
                      <LottiePlayer
                        animationData={WORKFLOW_PULSE_LOTTIE}
                        className="w-8 h-8 shrink-0"
                      />
                    </div>

                    <div className="pb-4 border-b border-stone-200">
                      <div className="text-xs text-stone-500 mb-1">Perkiraan Total Biaya</div>
                      <motion.div
                        key={getEstimatedRange()}
                        initial={{ opacity: 0.5, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.18 }}
                        className="text-2xl sm:text-3xl font-extrabold text-stone-900 tabular-nums"
                      >
                        {getEstimatedRange()}
                      </motion.div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="text-xs text-stone-500">Perkiraan Selesai</div>
                        <div className="text-sm font-bold text-stone-900 mt-0.5 tabular-nums">
                          {getEstimatedTimeline()}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-stone-500">Garansi Bimbingan</div>
                        <div className="text-sm font-bold text-stone-900 mt-0.5 tabular-nums">
                          30 Hari Gratis
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-stone-500 leading-relaxed pt-2 border-t border-stone-200">
                      Angka di atas adalah perkiraan awal. Anda bisa berdiskusi terlebih dahulu agar biaya disesuaikan dengan kebutuhan nyata usaha Anda.
                    </p>
                  </div>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      const effectiveIncludeAI = includeAI && estimatorType !== 'ai-ml';
                      const estimatedRange = getEstimatedRange();
                      const estimatedTimeline = getEstimatedTimeline();
                      const scaleLabels: Record<'mvp' | 'business' | 'enterprise', string> = {
                        mvp: 'Usaha Pemula / Kecil',
                        business: 'Usaha Berkembang',
                        enterprise: 'Banyak Cabang / Besar',
                      };
                      const serviceName =
                        SERVICES_DATA.find((s) => s.id === estimatorType)?.title || estimatorType;
                      const noteParts = [
                        `Hasil perkiraan biaya:`,
                        `• Layanan: ${serviceName}`,
                        `• Skala: ${scaleLabels[scale]}`,
                        effectiveIncludeAI ? '• Tambahan: Fitur AI Klasifikasi / Prediksi' : null,
                        `• Perkiraan biaya: ${estimatedRange} (${estimatedTimeline})`,
                      ]
                        .filter(Boolean)
                        .join('\n');

                      trackEvent('service_click', {
                        service_id: estimatorType,
                        service_name: serviceName,
                        scale,
                        include_ai: effectiveIncludeAI,
                        estimated_range: estimatedRange,
                        location: 'services_estimator',
                      });
                      onSelectService(estimatorType, noteParts);
                    }}
                    className="mt-6 w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 transition-colors cursor-pointer"
                  >
                    <span>Konsultasikan Perkiraan Ini</span>
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
