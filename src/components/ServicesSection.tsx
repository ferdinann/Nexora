import React, { useState, useEffect, useRef } from 'react';
import { Check, ArrowRight } from 'lucide-react';
import { SERVICES_DATA } from '../data';
import { ServiceId } from '../types';
import { trackEvent } from '../lib/analytics';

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
    let base = 300000;
    if (estimatorType === 'data-entry') base = 150000;
    if (estimatorType === 'data-labeling') base = 150000;
    if (estimatorType === 'web-dev') base = 300000;
    if (estimatorType === 'data-bi') base = 400000;
    if (estimatorType === 'ai-automation') base = 600000;

    if (scale === 'business') base *= 1.8;
    if (scale === 'enterprise') base *= 3.2;
    if (includeAI && estimatorType !== 'ai-automation') base += 500000;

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
    return 'Chat Otomatis';
  };

  const filteredServices = SERVICES_DATA.filter((svc) => {
    if (selectedCategory === 'all') return true;
    return svc.category === selectedCategory;
  });

  return (
    <section
      id="layanan"
      ref={sectionRef}
      className="scroll-mt-16 py-16 lg:py-24 bg-white border-b border-stone-200"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 pb-8 border-b border-stone-200">
          <div className="max-w-2xl space-y-2">
            <p className="text-sm font-medium text-blue-700">
              Daftar Layanan &amp; Biaya
            </p>
            <h2
              id="services-heading"
              className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-900"
            >
              Pilih Bantuan Sesuai Kebutuhan Usaha Anda
            </h2>
            <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
              Semua layanan dijelaskan dengan jelas—mulai dari apa yang dikerjakan, hasil yang Anda terima, hingga perkiraan biayanya.
            </p>
          </div>

          {/* Segmented Mode Switcher */}
          <div className="inline-flex items-center p-1 rounded-lg bg-stone-100 border border-stone-200 self-start lg:self-auto shrink-0">
            <button
              type="button"
              onClick={() => {
                trackEvent('tab_click', { tab_name: 'daftar_layanan' });
                setActiveTab('cards');
              }}
              className={`px-4 py-2 rounded-md text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'cards'
                  ? 'bg-white text-stone-900 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Daftar Layanan
            </button>
            <button
              type="button"
              onClick={() => {
                trackEvent('tab_click', { tab_name: 'simulasi_biaya' });
                setActiveTab('estimator');
              }}
              className={`px-4 py-2 rounded-md text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'estimator'
                  ? 'bg-white text-stone-900 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Hitung Perkiraan Biaya
            </button>
          </div>
        </div>

        {/* View 1: Clean Numbered Services Grid */}
        {activeTab === 'cards' && (
          <div className="space-y-8">
            {/* Interactive Category Filter Bar */}
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'all', label: `Semua (${SERVICES_DATA.length})` },
                { id: 'data', label: 'Kelola Data' },
                { id: 'web', label: 'Website Usaha' },
                { id: 'ai', label: 'Balas Chat Otomatis' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedCategory(tab.id as 'all' | 'data' | 'web' | 'ai')}
                  className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedCategory === tab.id
                      ? 'bg-stone-900 text-white'
                      : 'bg-stone-100 text-stone-600 hover:text-stone-900 hover:bg-stone-200/70'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Minimalist Editorial Grid */}
            <div
              id="services-grid"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {filteredServices.map((service) => (
                <article
                  key={service.id}
                  id={`service-card-${service.id}`}
                  className="flex flex-col justify-between rounded-xl bg-stone-50/60 border border-stone-200 hover:border-stone-300 transition-colors p-6"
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
                  <div className="mt-6 pt-4 border-t border-stone-200 flex items-center justify-between gap-4">
                    <div>
                      <span className="text-xs text-stone-500 block">Biaya</span>
                      <span className="text-base font-bold text-stone-900 tabular-nums">
                        {service.startingPrice}
                      </span>
                    </div>

                    <button
                      id={`btn-select-service-${service.id}`}
                      type="button"
                      onClick={() => {
                        trackEvent('service_click', {
                          service_id: service.id,
                          service_name: service.title,
                          starting_price: service.startingPrice,
                          location: 'services_card',
                        });
                        onSelectService(service.id);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Pilih Layanan</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              ))}

              {/* Companion Card for Custom Bundle when showing all */}
              {selectedCategory === 'all' && (
                <article
                  id="service-card-bundle"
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

                  <div className="mt-6 pt-4 border-t border-stone-800 flex items-center justify-between gap-4">
                    <div>
                      <span className="text-xs text-stone-400 block">Konsultasi</span>
                      <span className="text-base font-bold text-white">Gratis 100%</span>
                    </div>

                    <button
                      id="btn-select-service-all"
                      type="button"
                      onClick={() => {
                        trackEvent('service_click', {
                          service_id: 'all',
                          service_name: 'Paket Gabungan / Konsultasi',
                          location: 'services_card',
                        });
                        onSelectService('all');
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold text-stone-900 bg-white hover:bg-stone-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Tanya Dulu</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              )}
            </div>
          </div>
        )}

        {/* View 2: Clean Cost Estimator */}
        {activeTab === 'estimator' && (
          <div
            id="services-estimator"
            className="rounded-xl bg-stone-50 border border-stone-200 p-6 sm:p-8"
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
                      { id: 'data-entry', label: 'Rapikan Data Entry (Mulai Rp 150 rb)' },
                      { id: 'web-dev', label: 'Pembuatan Website (Mulai Rp 300 rb)' },
                      { id: 'data-bi', label: 'Dashboard Laporan HP (Mulai Rp 400 rb)' },
                      { id: 'data-labeling', label: 'Sortir & Label Data (Mulai Rp 150 rb)' },
                      { id: 'ai-automation', label: 'Balas Chat Otomatis (Mulai Rp 600 rb)' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          const nextId = opt.id as ServiceId;
                          setEstimatorType(nextId);
                          if (nextId === 'ai-automation') {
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

                {estimatorType !== 'ai-automation' && (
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
                          Tambahkan Balas Chat WhatsApp Otomatis (+Rp 500 rb)
                        </span>
                        <span className="text-stone-600">
                          Membantu menjawab pertanyaan harga dan stok secara otomatis 24 jam
                        </span>
                      </div>
                    </label>
                  </div>
                )}
              </div>

              {/* Output Summary */}
              <div className="lg:col-span-5 rounded-xl bg-white border border-stone-200 p-6 flex flex-col justify-between">
                <div className="space-y-5">
                  <div className="text-xs font-semibold text-blue-700">
                    Perkiraan Biaya &amp; Waktu
                  </div>

                  <div className="pb-4 border-b border-stone-200">
                    <div className="text-xs text-stone-500 mb-1">Perkiraan Total Biaya</div>
                    <div className="text-2xl sm:text-3xl font-extrabold text-stone-900 tabular-nums">
                      {getEstimatedRange()}
                    </div>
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

                <button
                  type="button"
                  onClick={() => {
                    const effectiveIncludeAI = includeAI && estimatorType !== 'ai-automation';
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
                      effectiveIncludeAI ? '• Tambahan: Balas Chat WhatsApp Otomatis' : null,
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
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
