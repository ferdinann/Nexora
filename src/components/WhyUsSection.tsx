import React from 'react';
import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { ADVANTAGES_DATA, WORKFLOW_STEPS } from '../data';
import { trackEvent } from '../lib/analytics';
import { RoughHighlight } from './motion/RoughHighlight';
import { MotionStagger, Reveal, motionItemVariants } from './motion/MotionPrimitives';

interface WhyUsProps {
  onConsultClick: () => void;
}

export const WhyUsSection: React.FC<WhyUsProps> = ({ onConsultClick }) => {
  return (
    <section
      id="keunggulan"
      className="scroll-mt-16 py-12 sm:py-16 lg:py-24 bg-stone-50 border-b border-stone-200"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-16">
        {/* Header & 4 Advantages */}
        <div>
          <Reveal className="max-w-2xl space-y-2 mb-8 sm:mb-10">
            <p className="text-sm font-medium text-blue-700">
              Mengapa Memilih Nexora
            </p>
            <h2
              id="why-us-heading"
              className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-900 leading-snug"
            >
              Dirancang Agar Mudah Dipahami &amp;{' '}
              <RoughHighlight
                type="highlight"
                color="rgba(209, 250, 229, 0.85)"
                padding={[1, 4]}
                delay={460}
              >
                Langsung Terpakai
              </RoughHighlight>
            </h2>
            <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
              Anda fokus saja mengurus pelanggan dan perkembangan usaha—biar kami yang membereskan urusan teknisnya dengan rapi.
            </p>
          </Reveal>

          <MotionStagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {ADVANTAGES_DATA.map((adv) => (
              <motion.div
                key={adv.id}
                id={`advantage-card-${adv.id}`}
                variants={motionItemVariants}
                whileHover={{ y: -3, transition: { duration: 0.16, ease: [0.16, 1, 0.3, 1] } }}
                className="p-5 sm:p-6 rounded-xl bg-white border border-stone-200 hover:border-stone-300 transition-colors flex flex-col justify-between space-y-5 sm:space-y-6"
              >
                <div className="space-y-2">
                  <h3 className="text-base font-bold text-stone-900">{adv.title}</h3>
                  <p className="text-sm text-stone-600 leading-relaxed">
                    {adv.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-stone-200">
                  <div className="text-base font-bold text-stone-900 tabular-nums">{adv.stat}</div>
                  <div className="text-xs text-stone-500 mt-0.5">{adv.statLabel}</div>
                </div>
              </motion.div>
            ))}
          </MotionStagger>
        </div>

        {/* 4-Step Working Process */}
        <div className="space-y-6">
          <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-medium text-blue-700">
                Alur Kerja Sederhana
              </p>
              <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-stone-900 leading-snug">
                <RoughHighlight type="underline" color="#1D4ED8" strokeWidth={2} padding={1} delay={460}>
                  4 Langkah
                </RoughHighlight>{' '}
                Mudah Mulai dari Konsultasi hingga Selesai
              </h3>
            </div>

            <button
              type="button"
              onClick={() => {
                trackEvent('cta_click', {
                  button_name: 'Mulai Langkah 01 Sekarang',
                  location: 'why_us_methodology',
                });
                onConsultClick();
              }}
              className="min-h-[40px] inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800 hover:underline underline-offset-4 transition-colors self-start sm:self-auto whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Mulai Langkah 01 Sekarang</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="rounded-xl bg-stone-200 border border-stone-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px overflow-hidden">
              {WORKFLOW_STEPS.map((wf) => (
                <div key={wf.step} className="bg-white p-5 sm:p-6 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs font-medium text-stone-500 tabular-nums">
                      <span className="text-blue-700 font-bold">{wf.step}</span>
                      <span>{wf.timeline}</span>
                    </div>
                    <h4 className="text-base font-bold text-stone-900 leading-snug">
                      {wf.title}
                    </h4>
                    <p className="text-sm text-stone-600 leading-relaxed">
                      {wf.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
};
