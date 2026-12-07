/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * ============================================================================
 * KONFIGURASI ANALYTICS & USER BEHAVIOR TRACKING (GA4, GTM, CLARITY)
 * ============================================================================
 * 
 * Silakan ganti nilai placeholder ID berikut dengan ID akun resmi Anda:
 * - GA4_ID: Masukkan Google Analytics 4 Measurement ID Anda (contoh: 'G-A1B2C3D4E5')
 * - GTM_ID: Masukkan Google Tag Manager ID Anda jika menggunakan GTM (contoh: 'GTM-ABC1234')
 * - CLARITY_ID: Masukkan Microsoft Clarity Project ID Anda (contoh: 'm8x7y6z5')
 * 
 * Catatan:
 * Jika ID masih berupa placeholder (mengandung 'XXXX'), sistem tetap berjalan
 * 100% normal tanpa error console maupun error jaringan.
 */
export const ANALYTICS_CONFIG = {
  GA4_ID: 'G-XXXXXXXXXX', // <-- GANTI DENGAN GA4 MEASUREMENT ID ANDA
  GTM_ID: 'GTM-XXXXXXX',   // <-- GANTI DENGAN GTM CONTAINER ID ANDA (OPSIONAL)
  CLARITY_ID: 'CLARITY-XXXXXXXX', // <-- GANTI DENGAN CLARITY PROJECT ID ANDA
};

// Deklarasi global window untuk typescript
declare global {
  interface Window {
    dataLayer?: any[];
    gtag?: (...args: any[]) => void;
    clarity?: (...args: any[]) => void;
  }
}

/**
 * Memeriksa apakah ID analytics valid dan bukan placeholder bawaan
 */
const isValidTrackingId = (id: string, prefix?: string): boolean => {
  if (!id || typeof id !== 'string') return false;
  if (id.includes('XXXX') || id.includes('XXXXXXXX')) return false;
  if (prefix && !id.startsWith(prefix)) return false;
  return id.trim().length > 4;
};

/**
 * Filter Privasi: Memastikan TIDAK ADA Personally Identifiable Information (PII)
 * seperti nama, email, no telepon, atau pesan pribadi yang terkirim ke GA4/Clarity.
 */
const FORBIDDEN_PII_KEYS = [
  'name',
  'nama',
  'fullname',
  'full_name',
  'email',
  'mail',
  'phone',
  'whatsapp',
  'whatsapp_number',
  'tel',
  'message',
  'pesan',
  'note',
  'catatan',
  'body',
  'password',
  'ip',
  'address',
  'alamat',
];

export const sanitizeAnalyticsParams = (
  params?: Record<string, any>
): Record<string, any> => {
  if (!params || typeof params !== 'object') return {};

  const clean: Record<string, any> = {};
  for (const [key, value] of Object.entries(params)) {
    const lowerKey = key.toLowerCase();
    // Cegah key yang tergolong PII
    if (FORBIDDEN_PII_KEYS.includes(lowerKey)) {
      continue;
    }
    // Cegah nilai berupa email
    if (typeof value === 'string' && value.includes('@') && value.includes('.')) {
      continue;
    }
    // Cegah nilai yang tampak seperti nomor telepon panjang
    if (typeof value === 'string' && /^\+?[0-9\s-]{9,20}$/.test(value.trim())) {
      continue;
    }

    clean[key] = value;
  }
  return clean;
};

/**
 * Inisialisasi Script Analytics (GA4, GTM, Microsoft Clarity) secara asynchronous
 */
export const initAnalytics = (): void => {
  if (typeof window === 'undefined') return;

  // Siapkan dataLayer dan stub gtag yang aman agar tidak crash
  window.dataLayer = window.dataLayer || [];
  if (!window.gtag) {
    window.gtag = function () {
      window.dataLayer?.push(arguments);
    };
  }

  // 1. Inisialisasi Google Analytics 4 (GA4) jika ID valid
  const hasValidGA4 = isValidTrackingId(ANALYTICS_CONFIG.GA4_ID, 'G-');
  if (hasValidGA4) {
    const ga4ScriptId = 'ga4-tag-script';
    if (!document.getElementById(ga4ScriptId)) {
      const script = document.createElement('script');
      script.id = ga4ScriptId;
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${ANALYTICS_CONFIG.GA4_ID}`;
      document.head.appendChild(script);

      window.gtag('js', new Date());
      window.gtag('config', ANALYTICS_CONFIG.GA4_ID, {
        send_page_view: false, // Page view dikirim manual melalui trackPageView()
        anonymize_ip: true,
      });
    }
  }

  // 2. Inisialisasi Google Tag Manager (GTM) jika ID valid
  const hasValidGTM = isValidTrackingId(ANALYTICS_CONFIG.GTM_ID, 'GTM-');
  if (hasValidGTM) {
    const gtmScriptId = 'gtm-tag-script';
    if (!document.getElementById(gtmScriptId)) {
      const script = document.createElement('script');
      script.id = gtmScriptId;
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtm.js?id=${ANALYTICS_CONFIG.GTM_ID}`;
      document.head.appendChild(script);

      window.dataLayer.push({
        'gtm.start': new Date().getTime(),
        event: 'gtm.js',
      });
    }
  }

  // 3. Inisialisasi Microsoft Clarity jika ID valid
  const hasValidClarity = isValidTrackingId(ANALYTICS_CONFIG.CLARITY_ID);
  if (hasValidClarity) {
    const clarityScriptId = 'clarity-tag-script';
    if (!document.getElementById(clarityScriptId)) {
      (function (c: any, l: any, a: any, r: any, i: any, t?: any, y?: any) {
        c[a] =
          c[a] ||
          function () {
            (c[a].q = c[a].q || []).push(arguments);
          };
        t = l.createElement(r);
        t.id = clarityScriptId;
        t.async = 1;
        t.src = 'https://www.clarity.ms/tag/' + i;
        y = l.getElementsByTagName(r)[0];
        y.parentNode.insertBefore(t, y);
      })(window, document, 'clarity', 'script', ANALYTICS_CONFIG.CLARITY_ID);
    }
  } else {
    // Sediakan stub fungsi clarity jika belum aktif agar pemanggilan clarity() tidak error
    if (!window.clarity) {
      window.clarity = function () {
        // no-op stub
      };
    }
  }
};

/**
 * Helper Utama: Mengirimkan Custom Analytics Event
 * 
 * @param eventName Nama event standar (cth: 'cta_click', 'whatsapp_click')
 * @param parameters Metadata event non-PII (cth: { location: 'hero', button_name: 'Mulai Konsultasi' })
 */
export const trackEvent = (
  eventName: string,
  parameters: Record<string, any> = {}
): void => {
  try {
    const safeParams = sanitizeAnalyticsParams(parameters);

    // 1. Kirim ke Google Analytics 4 (gtag)
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', eventName, safeParams);
    }

    // 2. Kirim ke Google Tag Manager (dataLayer)
    if (typeof window !== 'undefined' && Array.isArray(window.dataLayer)) {
      window.dataLayer.push({
        event: eventName,
        ...safeParams,
      });
    }

    // 3. Kirim ke Microsoft Clarity (Custom Event)
    if (typeof window !== 'undefined' && typeof window.clarity === 'function') {
      try {
        window.clarity('event', eventName);
      } catch {
        // Abaikan jika clarity sedang membatasi request
      }
    }

    // Log informatif untuk developer di mode development
    if (import.meta.env.DEV) {
      console.log(`📊 [Analytics] Event: "${eventName}"`, safeParams);
    }
  } catch (error) {
    // Fail-safe: jangan pernah biarkan tracking menghentikan fungsionalitas UI
    console.warn('Gagal memproses analytics tracking:', error);
  }
};

/**
 * Tracking Page View
 */
export const trackPageView = (pageTitle?: string, pagePath?: string): void => {
  const currentPath = pagePath || (typeof window !== 'undefined' ? window.location.pathname : '/');
  const currentTitle = pageTitle || (typeof document !== 'undefined' ? document.title : 'Nexora');

  trackEvent('page_view', {
    page_title: currentTitle,
    page_location: typeof window !== 'undefined' ? window.location.href : '',
    page_path: currentPath,
  });
};

/**
 * Helper Scroll Depth Tracking (50% dan 90%)
 * Memastikan event hanya dikirim tepat 1 kali per page view.
 */
export const setupScrollDepthTracking = (): (() => void) => {
  if (typeof window === 'undefined') return () => {};

  let hasTracked50 = false;
  let hasTracked90 = false;
  let ticking = false;

  const handleScroll = () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const windowHeight = window.innerHeight;
        const docHeight = Math.max(
          document.body.scrollHeight,
          document.documentElement.scrollHeight,
          document.body.offsetHeight,
          document.documentElement.offsetHeight,
          document.body.clientHeight,
          document.documentElement.clientHeight
        );

        const totalScrollable = docHeight - windowHeight;
        if (totalScrollable <= 0) {
          ticking = false;
          return;
        }

        const scrollPercentage = Math.round((scrollTop / totalScrollable) * 100);

        // Track 50% scroll
        if (scrollPercentage >= 50 && !hasTracked50) {
          hasTracked50 = true;
          trackEvent('scroll_50', {
            depth_percentage: 50,
            page_path: window.location.pathname,
          });
        }

        // Track 90% scroll
        if (scrollPercentage >= 90 && !hasTracked90) {
          hasTracked90 = true;
          trackEvent('scroll_90', {
            depth_percentage: 90,
            page_path: window.location.pathname,
          });
        }

        ticking = false;
      });
      ticking = true;
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });

  // Return cleanup function
  return () => {
    window.removeEventListener('scroll', handleScroll);
  };
};
