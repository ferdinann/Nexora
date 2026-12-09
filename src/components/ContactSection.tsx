import React, { useState, useEffect, useRef } from 'react';
import {
  Mail,
  Phone,
  MessageSquare,
  Clock,
  MapPin,
  Download,
  AlertCircle,
} from 'lucide-react';
import { motion } from 'motion/react';
import { AGENCY_INFO, SERVICES_DATA } from '../data';
import { ServiceSelection } from '../types';
import { trackEvent } from '../lib/analytics';
import { RoughHighlight } from './motion/RoughHighlight';
import { LottiePlayer } from './motion/LottiePlayer';
import { CHECK_SUCCESS_LOTTIE } from '../animations/lottieData';
import { Reveal } from './motion/MotionPrimitives';

interface ContactSectionProps {
  serviceSelection?: ServiceSelection | null;
}

interface SubmittedSnapshot {
  name: string;
  email: string;
  whatsapp: string;
  serviceLabel: string;
  timelineLabel: string;
  message: string;
  waUrl: string;
}

const SERVICE_LABEL_MAP: Record<string, string> = {
  'data-entry': 'Jasa Data Entry & Rapikan Data',
  'web-dev': 'Pembuatan Website Usaha',
  'data-bi': 'Dashboard & Laporan Bisnis',
  'data-labeling': 'Penyortiran & Pelabelan Data',
  'ai-ml': 'Jasa Pembuatan AI (Klasifikasi, Clustering & Prediksi)',
  'all': 'Paket Gabungan / Konsultasi Umum',
};

const TIMELINE_LABEL_MAP: Record<string, string> = {
  'segera': 'Segera (< 1 Minggu)',
  '1-bulan': 'Bulan Ini',
  'fleksibel': 'Fleksibel / Tanya Dulu',
};

export const ContactSection: React.FC<ContactSectionProps> = ({ serviceSelection }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [service, setService] = useState<string>('data-entry');
  const [timeline, setTimeline] = useState('segera');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submittedSnapshot, setSubmittedSnapshot] = useState<SubmittedSnapshot | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const hasTrackedFormStart = useRef(false);
  const lastAutoNoteRef = useRef<string>('');

  const handleFormInteraction = () => {
    if (!hasTrackedFormStart.current) {
      hasTrackedFormStart.current = true;
      trackEvent('contact_form_start', {
        form_name: 'consultation_form',
      });
    }
  };

  useEffect(() => {
    if (!serviceSelection) return;

    setService(serviceSelection.serviceId);
    if (serviceSelection.note) {
      setMessage(serviceSelection.note);
      lastAutoNoteRef.current = serviceSelection.note;
    } else if (lastAutoNoteRef.current && message === lastAutoNoteRef.current) {
      setMessage('');
      lastAutoNoteRef.current = '';
    }

    setSubmitted(false);
    setSubmittedSnapshot(null);
    setValidationError(null);
  }, [serviceSelection]);

  const buildWhatsAppUrl = (params: {
    nameValue: string;
    emailValue: string;
    whatsappValue: string;
    serviceLabel: string;
    timelineLabel: string;
    messageValue: string;
  }) => {
    const lines = [
      'Halo Nexora, saya ingin konsultasi gratis:',
      '',
      `*Nama Lengkap:* ${params.nameValue || '-'}`,
      `*Nomor WhatsApp:* ${params.whatsappValue || '-'}`,
      params.emailValue ? `*Alamat Email:* ${params.emailValue}` : null,
      `*Layanan Diminati:* ${params.serviceLabel}`,
      `*Rencana Mulai:* ${params.timelineLabel}`,
      '',
      '*Cerita / Kebutuhan Usaha:*',
      params.messageValue || 'Bisa bantu jelaskan langkah dan perkiraan biayanya?',
    ]
      .filter((line): line is string => line !== null)
      .join('\n');

    return `https://wa.me/${AGENCY_INFO.whatsappNumber}?text=${encodeURIComponent(lines)}`;
  };

  const triggerWhatsAppLaunch = (waUrl: string) => {
    const tempLink = document.createElement('a');
    tempLink.href = waUrl;
    tempLink.target = '_blank';
    tempLink.rel = 'noopener noreferrer';
    document.body.appendChild(tempLink);
    tempLink.click();
    document.body.removeChild(tempLink);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedWhatsapp = whatsapp.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2) {
      setValidationError('Mohon isi nama lengkap Anda (minimal 2 karakter).');
      return;
    }

    const whatsappDigits = trimmedWhatsapp.replace(/\D/g, '');
    if (whatsappDigits.length < 8 || whatsappDigits.length > 18) {
      setValidationError('Nomor WhatsApp harus berisi 8–18 digit angka yang valid.');
      return;
    }

    if (trimmedEmail.length > 0) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(trimmedEmail)) {
        setValidationError(
          'Alamat email belum valid. Mohon periksa kembali atau kosongkan jika tidak ingin mengisi.'
        );
        return;
      }
    }

    if (trimmedMessage.length > 2000) {
      setValidationError('Cerita kebutuhan maksimal 2000 karakter.');
      return;
    }

    const selectedServiceName = SERVICE_LABEL_MAP[service] || service;
    const selectedTimelineName = TIMELINE_LABEL_MAP[timeline] || timeline;

    const waUrl = buildWhatsAppUrl({
      nameValue: trimmedName,
      emailValue: trimmedEmail,
      whatsappValue: trimmedWhatsapp,
      serviceLabel: selectedServiceName,
      timelineLabel: selectedTimelineName,
      messageValue: trimmedMessage,
    });

    trackEvent('contact_form_submit', {
      form_name: 'consultation_form',
      channel: 'whatsapp',
      service_selected: service,
      timeline_selected: timeline,
    });

    triggerWhatsAppLaunch(waUrl);

    setSubmittedSnapshot({
      name: trimmedName,
      email: trimmedEmail,
      whatsapp: trimmedWhatsapp,
      serviceLabel: selectedServiceName,
      timelineLabel: selectedTimelineName,
      message: trimmedMessage,
      waUrl,
    });
    setSubmitted(true);
  };

  const getMailtoDirectLink = () => {
    const sName = SERVICE_LABEL_MAP[service] || service;
    const tName = TIMELINE_LABEL_MAP[timeline] || timeline;

    const subject = encodeURIComponent(
      `[Konsultasi Baru Nexora] ${name.trim() || 'Calon Klien'} - ${sName}`
    );
    const lines = [
      'Halo Tim Nexora,',
      '',
      'Berikut rincian formulir konsultasi yang diisi melalui website:',
      '--------------------------------------------------',
      `Nama Lengkap       : ${name.trim() || '-'}`,
      `Nomor WhatsApp     : ${whatsapp.trim() || '-'}`,
      `Alamat Email       : ${email.trim() || '-'}`,
      `Layanan Diminati   : ${sName}`,
      `Rencana Mulai      : ${tName}`,
      '--------------------------------------------------',
      '',
      'Cerita / Kebutuhan Usaha:',
      message.trim() || '(Tidak ada catatan tambahan)',
      '',
      'Mohon tanggapan dan jadwal diskusi singkatnya.',
      `Terima kasih, ${name.trim() || 'Calon Klien'}`,
    ];
    const body = encodeURIComponent(lines.join('\r\n'));
    return `mailto:${AGENCY_INFO.email}?subject=${subject}&body=${body}`;
  };

  const handleDownloadProfile = () => {
    trackEvent('download', {
      file_name: 'Nexora-Ringkasan-Layanan.txt',
      file_type: 'txt',
      location: 'contact_section',
    });

    const servicesSummary = SERVICES_DATA.map(
      (s, i) => `${i + 1}. ${s.title} (${s.startingPrice})\n   ${s.description}`
    ).join('\n\n');

    const profileText = `
=================================================================
NEXORA - RINGKASAN LAYANAN & ESTIMASI BIAYA
Partner Praktis Website, Data & AI Bisnis untuk Usaha Anda
=================================================================

KONTAK LANGSUNG:
• WhatsApp : ${AGENCY_INFO.phone}
• Email    : ${AGENCY_INFO.email}
• Layanan  : ${AGENCY_INFO.location}

DAFTAR LAYANAN & BIAYA MULAI:
${servicesSummary}

GARANSI & PENDAMPINGAN:
• Komunikasi bahasa sehari-hari yang mudah dipahami
• Biaya disepakati jelas di awal sebelum dikerjakan
• Garansi & bimbingan pemakaian 30 hari setelah selesai
=================================================================
`.trim();

    const blob = new Blob([profileText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Nexora-Ringkasan-Layanan.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const getWhatsAppDirectLink = () => {
    const sName = SERVICE_LABEL_MAP[service] || 'Layanan Usaha';
    const tName = TIMELINE_LABEL_MAP[timeline] || timeline;
    return buildWhatsAppUrl({
      nameValue: name.trim(),
      emailValue: email.trim(),
      whatsappValue: whatsapp.trim(),
      serviceLabel: sName,
      timelineLabel: tName,
      messageValue: message.trim(),
    });
  };

  return (
    <section id="kontak" className="scroll-mt-16 py-12 sm:py-16 lg:py-24 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <Reveal className="max-w-2xl space-y-2 mb-8 sm:mb-10">
          <p className="text-sm font-medium text-blue-700">
            Konsultasi &amp; Kontak
          </p>
          <h2
            id="contact-heading"
            className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-900 leading-snug"
          >
            <RoughHighlight type="underline" color="#1D4ED8" strokeWidth={2.5} padding={1} delay={460}>
              Tanya Dulu Gratis
            </RoughHighlight>
            , Tanpa Harus Langsung Pesan
          </h2>
          <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
            Ceritakan saja kebutuhan usaha atau masalah pencatatan Anda. Kami siap membantu mencarikan cara yang paling praktis dan sesuai anggaran.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
          {/* Left Column: Direct Info & WhatsApp Fast Track */}
          <div className="lg:col-span-5">
            <div className="h-full p-5 sm:p-8 rounded-xl bg-stone-50 border border-stone-200 flex flex-col justify-between space-y-6">
              <div className="space-y-6">
                <div className="space-y-1.5">
                  <h3 className="text-lg font-bold text-stone-900">Hubungi Langsung</h3>
                  <p className="text-sm text-stone-600 leading-relaxed">
                    Rata-rata balasan kurang dari 2 jam pada jam kerja.
                  </p>
                </div>

                {/* Clean Info List */}
                <div className="space-y-4 pt-2 border-t border-stone-200">
                  <div className="flex items-start gap-3 text-sm">
                    <Phone className="w-4 h-4 text-emerald-700 shrink-0 mt-1" />
                    <div>
                      <div className="text-xs text-stone-500">WhatsApp / Telepon</div>
                      <a
                        href={getWhatsAppDirectLink()}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => {
                          trackEvent('whatsapp_click', {
                            location: 'contact_section_phone_link',
                          });
                        }}
                        className="text-stone-900 font-medium hover:text-emerald-700 hover:underline transition-colors tabular-nums"
                      >
                        {AGENCY_INFO.phone}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 text-sm">
                    <Mail className="w-4 h-4 text-blue-700 shrink-0 mt-1" />
                    <div>
                      <div className="text-xs text-stone-500">Email Resmi</div>
                      <a
                        href={`mailto:${AGENCY_INFO.email}`}
                        onClick={() => {
                          trackEvent('email_click', {
                            location: 'contact_section_info',
                          });
                        }}
                        className="text-stone-900 font-medium hover:text-blue-700 hover:underline transition-colors break-all"
                      >
                        {AGENCY_INFO.email}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 text-sm">
                    <MapPin className="w-4 h-4 text-stone-600 shrink-0 mt-1" />
                    <div>
                      <div className="text-xs text-stone-500">Wilayah Layanan</div>
                      <div className="text-stone-900 font-medium">{AGENCY_INFO.location}</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 text-sm">
                    <Clock className="w-4 h-4 text-stone-600 shrink-0 mt-1" />
                    <div>
                      <div className="text-xs text-stone-500">Jam Operasional</div>
                      <div className="text-stone-900 font-medium tabular-nums">
                        Senin – Sabtu, 08.00 – 20.00 WIB
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-stone-200 space-y-2.5">
                <a
                  id="direct-whatsapp-cta"
                  href={getWhatsAppDirectLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    trackEvent('whatsapp_click', {
                      location: 'contact_section_direct_button',
                    });
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 transition-colors"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Chat Langsung via WhatsApp</span>
                </a>

                <button
                  type="button"
                  id="btn-download-company-profile"
                  onClick={handleDownloadProfile}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-medium text-stone-700 hover:text-stone-900 bg-white border border-stone-300 hover:border-stone-400 transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4 text-stone-600" />
                  <span>Simpan Ringkasan Layanan &amp; Harga</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Minimalist Consultation Form -> Direct WhatsApp */}
          <div className="lg:col-span-7">
            <div className="h-full p-5 sm:p-8 rounded-xl bg-stone-50 border border-stone-200">
              {submitted && submittedSnapshot ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="py-6 sm:py-8 text-center space-y-5"
                >
                  <LottiePlayer
                    animationData={CHECK_SUCCESS_LOTTIE}
                    loop={false}
                    className="w-20 h-20 mx-auto"
                    ariaLabel="Pesan WhatsApp siap dikirim"
                  />
                  <div className="space-y-2">
                    <h3 className="text-xl font-bold text-stone-900">
                      Pesan WhatsApp Siap Dikirim!
                    </h3>
                    <p className="text-sm text-stone-600 max-w-md mx-auto leading-relaxed">
                      Aplikasi WhatsApp sedang dibuka dengan rincian formulir Anda menuju nomor{' '}
                      <span className="text-emerald-700 font-semibold tabular-nums">
                        {AGENCY_INFO.phone}
                      </span>
                      . Anda tinggal menekan tombol Kirim di WhatsApp.
                    </p>
                  </div>

                  <div className="max-w-md mx-auto text-left bg-white border border-stone-200 rounded-lg p-4 text-xs sm:text-sm space-y-2 text-stone-700">
                    <div className="flex justify-between gap-3">
                      <span className="text-stone-500 shrink-0">Nama</span>
                      <span className="font-semibold text-stone-900 text-right min-w-0 break-words">
                        {submittedSnapshot.name}
                      </span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="text-stone-500 shrink-0">WhatsApp</span>
                      <span className="font-medium text-stone-900 text-right tabular-nums min-w-0 break-all">
                        {submittedSnapshot.whatsapp}
                      </span>
                    </div>
                    {submittedSnapshot.email && (
                      <div className="flex justify-between gap-3">
                        <span className="text-stone-500 shrink-0">Email</span>
                        <span className="font-medium text-stone-900 text-right min-w-0 break-all">
                          {submittedSnapshot.email}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between gap-3">
                      <span className="text-stone-500 shrink-0">Layanan</span>
                      <span className="font-medium text-stone-900 text-right min-w-0 break-words">
                        {submittedSnapshot.serviceLabel}
                      </span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="text-stone-500 shrink-0">Waktu</span>
                      <span className="font-medium text-stone-900 text-right min-w-0 break-words">
                        {submittedSnapshot.timelineLabel}
                      </span>
                    </div>
                    {submittedSnapshot.message && (
                      <div className="pt-2 mt-2 border-t border-stone-200 space-y-1">
                        <span className="text-stone-500 block">Kebutuhan Usaha</span>
                        <p className="text-stone-900 whitespace-pre-wrap leading-relaxed break-words">
                          {submittedSnapshot.message}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                    <a
                      href={submittedSnapshot.waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        trackEvent('whatsapp_click', {
                          location: 'contact_section_success',
                        });
                      }}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 transition-colors cursor-pointer"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>Buka WhatsApp Sekarang</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                      }}
                      className="w-full sm:w-auto px-4 py-2.5 rounded-lg text-xs sm:text-sm font-medium text-stone-700 bg-white border border-stone-300 hover:border-stone-400 cursor-pointer"
                    >
                      Ubah Data
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setName('');
                        setEmail('');
                        setWhatsapp('');
                        setMessage('');
                        lastAutoNoteRef.current = '';
                        setSubmittedSnapshot(null);
                        setSubmitted(false);
                      }}
                      className="w-full sm:w-auto px-4 py-2.5 rounded-lg text-xs sm:text-sm font-medium text-stone-600 hover:text-stone-900 cursor-pointer"
                    >
                      Isi Formulir Baru
                    </button>
                  </div>

                  <div className="pt-1">
                    <a
                      href={getMailtoDirectLink()}
                      onClick={() => {
                        trackEvent('email_click', {
                          location: 'contact_section_success_mailto',
                        });
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:underline"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Atau kirim salinan juga lewat Aplikasi Email</span>
                    </a>
                  </div>
                </motion.div>
              ) : (
                <form
                  id="consultation-form"
                  noValidate
                  onSubmit={handleSubmit}
                  onFocus={handleFormInteraction}
                  className="space-y-4"
                >
                  <div className="space-y-1 mb-1">
                    <h3 className="text-lg font-bold text-stone-900">
                      Formulir Konsultasi Gratis
                    </h3>
                    <p className="text-xs sm:text-sm text-stone-600">
                      Isi data di bawah, lalu klik kirim untuk langsung membuka WhatsApp dengan pesan yang sudah terisi otomatis.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="form-input-name" className="block text-xs font-semibold text-stone-700 mb-1.5">
                        Nama Lengkap <span className="text-rose-600">*</span>
                      </label>
                      <input
                        id="form-input-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Contoh: Ibu Rina / Pak Budi"
                        className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-stone-300 text-stone-900 text-sm focus:outline-none focus:border-blue-700 focus:ring-1 focus:ring-blue-700 placeholder:text-stone-400"
                      />
                    </div>

                    <div>
                      <label htmlFor="form-input-whatsapp" className="block text-xs font-semibold text-stone-700 mb-1.5">
                        Nomor WhatsApp <span className="text-rose-600">*</span>
                      </label>
                      <input
                        id="form-input-whatsapp"
                        type="tel"
                        required
                        value={whatsapp}
                        onChange={(e) => setWhatsapp(e.target.value)}
                        placeholder="08xxxxxxxxxx"
                        className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-stone-300 text-stone-900 text-sm focus:outline-none focus:border-blue-700 focus:ring-1 focus:ring-blue-700 placeholder:text-stone-400"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="form-input-email" className="block text-xs font-semibold text-stone-700 mb-1.5">
                        Alamat Email <span className="text-stone-400 font-normal">(Opsional)</span>
                      </label>
                      <input
                        id="form-input-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="nama@email.com"
                        className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-stone-300 text-stone-900 text-sm focus:outline-none focus:border-blue-700 focus:ring-1 focus:ring-blue-700 placeholder:text-stone-400"
                      />
                    </div>

                    <div>
                      <label htmlFor="form-select-service" className="block text-xs font-semibold text-stone-700 mb-1.5">
                        Layanan yang Diminati
                      </label>
                      <select
                        id="form-select-service"
                        value={service}
                        onChange={(e) => setService(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-stone-300 text-stone-900 text-sm focus:outline-none focus:border-blue-700 focus:ring-1 focus:ring-blue-700"
                      >
                        <option value="data-entry">Jasa Data Entry &amp; Rapikan Data</option>
                        <option value="web-dev">Pembuatan Website Usaha</option>
                        <option value="data-bi">Dashboard &amp; Laporan Bisnis</option>
                        <option value="data-labeling">Penyortiran &amp; Pelabelan Data</option>
                        <option value="ai-ml">Jasa Pembuatan AI (Klasifikasi, Clustering &amp; Prediksi)</option>
                        <option value="all">Paket Gabungan / Belum Yakin</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                      Kapan Rencananya Ingin Dimulai?
                    </label>
                    <div className="grid grid-cols-1 min-[420px]:grid-cols-3 gap-2">
                      {[
                        { id: 'segera', label: 'Segera (< 1 Mgg)' },
                        { id: '1-bulan', label: 'Bulan Ini' },
                        { id: 'fleksibel', label: 'Tanya-Tanya Dulu' },
                      ].map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setTimeline(t.id)}
                          className={`min-h-[44px] py-2.5 px-3 rounded-lg text-xs font-medium border text-center transition-colors cursor-pointer ${
                            timeline === t.id
                              ? 'bg-blue-700 border-blue-700 text-white'
                              : 'bg-white border-stone-300 text-stone-700 hover:border-stone-400'
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="form-textarea-message" className="block text-xs font-semibold text-stone-700 mb-1.5">
                      Ceritakan Singkat Kebutuhan Anda
                    </label>
                    <textarea
                      id="form-textarea-message"
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Contoh: Saya punya banyak nota penjualan yang mau dirapikan ke Excel, atau mau bikin website katalog toko..."
                      className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-stone-300 text-stone-900 text-sm focus:outline-none focus:border-blue-700 focus:ring-1 focus:ring-blue-700 placeholder:text-stone-400"
                    />
                  </div>

                  {validationError && (
                    <div
                      role="alert"
                      className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-900 text-xs sm:text-sm flex items-start gap-2.5"
                    >
                      <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                      <p className="leading-relaxed">{validationError}</p>
                    </div>
                  )}

                  <div className="pt-2">
                    <button
                      id="form-submit-button"
                      type="submit"
                      className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-lg text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 transition-colors cursor-pointer"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>Kirim Konsultasi via WhatsApp</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
