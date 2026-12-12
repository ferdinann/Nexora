import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import nodemailer from 'nodemailer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_PUBLIC_ORIGIN = 'https://nexora-steel-phi.vercel.app';

const PORT = Number(process.env.PORT) || 3000;
const RECEIVER_EMAIL = process.env.CONTACT_RECEIVER_EMAIL || 'nexoraofficially0@gmail.com';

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

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + 10 * 60 * 1000 });
    return false;
  }
  if (entry.count >= 15) {
    return true;
  }
  entry.count += 1;
  return false;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeSingleLine(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function normalizeWhatsappDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('8')) {
    return `62${digits}`;
  }
  return digits;
}

function formatWibTimestamp(date = new Date()): string {
  try {
    const formatted = new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      dateStyle: 'full',
      timeStyle: 'short',
    }).format(date);
    return `${formatted} WIB`;
  } catch {
    return date.toISOString();
  }
}

function getSafeOrigin(): string {
  const raw = process.env.APP_URL?.trim() || '';
  if (raw && raw !== 'MY_APP_URL') {
    try {
      const parsed = new URL(raw);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.origin;
      }
    } catch {
      // Fallback below
    }
  }
  return DEFAULT_PUBLIC_ORIGIN;
}

function resolveRequestOrigin(req: Request): string {
  const rawForwardedHost = req.headers['x-forwarded-host'];
  const rawHost = Array.isArray(rawForwardedHost)
    ? rawForwardedHost[0]
    : rawForwardedHost || req.get('host') || '';
  const host = rawHost.split(',')[0].trim();

  const isLocalHost =
    !host ||
    host.startsWith('localhost') ||
    host.startsWith('127.0.0.1') ||
    host.startsWith('0.0.0.0');

  if (!isLocalHost && /^[a-zA-Z0-9.-]+(:\d+)?$/.test(host)) {
    const rawProto = req.headers['x-forwarded-proto'];
    const protoCandidate = (
      Array.isArray(rawProto) ? rawProto[0] : rawProto || req.protocol || 'https'
    )
      .split(',')[0]
      .trim()
      .toLowerCase();
    const proto = protoCandidate === 'http' ? 'http' : 'https';
    try {
      return new URL(`${proto}://${host}`).origin;
    } catch {
      // Fallback to getSafeOrigin
    }
  }

  return getSafeOrigin();
}

function injectOriginIntoHtml(html: string, origin: string): string {
  return html.split(DEFAULT_PUBLIC_ORIGIN).join(origin);
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    const hasSmtp = Boolean(process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim());
    const hasResend = Boolean(process.env.RESEND_API_KEY?.trim());
    res.json({ ok: true, emailConfigured: hasSmtp || hasResend });
  });

  app.post('/api/contact', async (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        ok: false,
        status: 'rate_limited',
        message: 'Terlalu banyak percobaan dalam beberapa menit terakhir. Mohon tunggu sebentar atau hubungi lewat WhatsApp.',
      });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const name = sanitizeSingleLine(typeof body.name === 'string' ? body.name : '');
    const email = sanitizeSingleLine(typeof body.email === 'string' ? body.email : '');
    const whatsapp = sanitizeSingleLine(typeof body.whatsapp === 'string' ? body.whatsapp : '');
    const service = sanitizeSingleLine(typeof body.service === 'string' ? body.service : 'all') || 'all';
    const timeline = sanitizeSingleLine(typeof body.timeline === 'string' ? body.timeline : 'fleksibel') || 'fleksibel';
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (name.length < 2 || name.length > 120) {
      res.status(400).json({
        ok: false,
        status: 'validation_error',
        message: 'Mohon isi nama lengkap Anda (minimal 2 karakter).',
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email) || email.length > 160) {
      res.status(400).json({
        ok: false,
        status: 'validation_error',
        message: 'Format alamat email belum valid. Mohon periksa kembali.',
      });
      return;
    }

    const digitsOnly = whatsapp.replace(/\D/g, '');
    if (digitsOnly.length < 8 || digitsOnly.length > 18) {
      res.status(400).json({
        ok: false,
        status: 'validation_error',
        message: 'Nomor WhatsApp harus berisi 8–18 digit angka yang valid.',
      });
      return;
    }

    if (message.length > 2000) {
      res.status(400).json({
        ok: false,
        status: 'validation_error',
        message: 'Cerita kebutuhan maksimal 2000 karakter.',
      });
      return;
    }

    const serviceLabel = SERVICE_LABEL_MAP[service] || SERVICE_LABEL_MAP['all'];
    const timelineLabel = TIMELINE_LABEL_MAP[timeline] || TIMELINE_LABEL_MAP['fleksibel'];
    const submittedAt = formatWibTimestamp();
    const waNormalized = normalizeWhatsappDigits(whatsapp);
    const waLink = `https://wa.me/${waNormalized}`;
    const mailtoReplyLink = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(`Re: Konsultasi Nexora - ${serviceLabel}`)}`;
    const subjectLine = `[Konsultasi Baru Nexora] ${name} - ${serviceLabel}`;

    const textContent = [
      '====================================================',
      'PERMINTAAN KONSULTASI BARU - WEBSITE NEXORA',
      '====================================================',
      `Waktu Masuk         : ${submittedAt}`,
      `Nama Lengkap        : ${name}`,
      `Alamat Email        : ${email}`,
      `Nomor WhatsApp      : ${whatsapp} (${waLink})`,
      `Layanan Diminati    : ${serviceLabel}`,
      `Rencana Mulai       : ${timelineLabel}`,
      '',
      'Cerita / Kebutuhan Usaha:',
      '----------------------------------------------------',
      message || '(Tidak ada catatan tambahan)',
      '----------------------------------------------------',
    ].join('\n');

    const htmlContent = `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; background-color: #f5f5f4; padding: 24px; color: #1c1917;">
        <div style="max-width: 620px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e7e5e4; border-radius: 12px; overflow: hidden;">
          <div style="background-color: #1d4ed8; padding: 20px 24px; color: #ffffff;">
            <div style="font-size: 12px; font-weight: 600; opacity: 0.9; text-transform: uppercase; letter-spacing: 0.04em;">
              Formulir Konsultasi Website Nexora
            </div>
            <h2 style="margin: 6px 0 0; font-size: 20px; font-weight: 700; color: #ffffff;">
              Permintaan Konsultasi dari ${escapeHtml(name)}
            </h2>
            <div style="margin-top: 6px; font-size: 13px; opacity: 0.92;">
              Diterima pada ${escapeHtml(submittedAt)}
            </div>
          </div>

          <div style="padding: 24px;">
            <table style="width: 100%; border-collapse: collapse; font-size: 14px; border: 1px solid #e7e5e4;">
              <tr style="background-color: #fafaf9;">
                <td style="padding: 12px 14px; border-bottom: 1px solid #e7e5e4; font-weight: 600; color: #57534e; width: 38%;">Nama Lengkap</td>
                <td style="padding: 12px 14px; border-bottom: 1px solid #e7e5e4; font-weight: 700; color: #1c1917;">${escapeHtml(name)}</td>
              </tr>
              <tr style="background-color: #ffffff;">
                <td style="padding: 12px 14px; border-bottom: 1px solid #e7e5e4; font-weight: 600; color: #57534e;">Alamat Email</td>
                <td style="padding: 12px 14px; border-bottom: 1px solid #e7e5e4;">
                  <a href="mailto:${escapeHtml(email)}" style="color: #1d4ed8; font-weight: 600; text-decoration: none;">${escapeHtml(email)}</a>
                </td>
              </tr>
              <tr style="background-color: #fafaf9;">
                <td style="padding: 12px 14px; border-bottom: 1px solid #e7e5e4; font-weight: 600; color: #57534e;">Nomor WhatsApp</td>
                <td style="padding: 12px 14px; border-bottom: 1px solid #e7e5e4; font-weight: 700; color: #1c1917;">
                  ${escapeHtml(whatsapp)}
                  <span style="font-weight: 400; margin-left: 8px;">
                    (<a href="${waLink}" style="color: #047857; font-weight: 600; text-decoration: none;">Buka Chat WA</a>)
                  </span>
                </td>
              </tr>
              <tr style="background-color: #ffffff;">
                <td style="padding: 12px 14px; border-bottom: 1px solid #e7e5e4; font-weight: 600; color: #57534e;">Layanan Diminati</td>
                <td style="padding: 12px 14px; border-bottom: 1px solid #e7e5e4; font-weight: 700; color: #1d4ed8;">${escapeHtml(serviceLabel)}</td>
              </tr>
              <tr style="background-color: #fafaf9;">
                <td style="padding: 12px 14px; font-weight: 600; color: #57534e;">Rencana Mulai</td>
                <td style="padding: 12px 14px; font-weight: 600; color: #1c1917;">${escapeHtml(timelineLabel)}</td>
              </tr>
            </table>

            <div style="margin-top: 20px; padding: 16px; background-color: #fafaf9; border: 1px solid #e7e5e4; border-left: 4px solid #1d4ed8; border-radius: 6px;">
              <div style="font-size: 13px; font-weight: 700; color: #44403c; margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.03em;">
                Cerita / Kebutuhan Usaha
              </div>
              <div style="font-size: 14px; color: #1c1917; line-height: 1.6; white-space: pre-wrap;">${escapeHtml(message || 'Tidak ada catatan tambahan.')}</div>
            </div>

            <div style="margin-top: 22px; padding-top: 16px; border-top: 1px solid #e7e5e4;">
              <a href="${waLink}" style="display: inline-block; background-color: #047857; color: #ffffff; text-decoration: none; font-size: 13px; font-weight: 600; padding: 10px 16px; border-radius: 8px; margin-right: 8px;">
                Balas via WhatsApp
              </a>
              <a href="${mailtoReplyLink}" style="display: inline-block; background-color: #1d4ed8; color: #ffffff; text-decoration: none; font-size: 13px; font-weight: 600; padding: 10px 16px; border-radius: 8px;">
                Balas via Email
              </a>
            </div>
          </div>
        </div>
      </div>
    `;

    // 1. Direct SMTP via Nodemailer when configured
    const smtpUser = process.env.SMTP_USER?.trim();
    const smtpPass = process.env.SMTP_PASS?.trim();
    if (smtpUser && smtpPass) {
      try {
        const smtpHost = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
        const smtpPort = Number(process.env.SMTP_PORT) || 465;
        const transporter = nodemailer.createTransport({
          host: smtpHost,
          port: smtpPort,
          secure: smtpPort === 465,
          auth: {
            user: smtpUser,
            pass: smtpPass,
          },
        });

        await transporter.sendMail({
          from: `"Nexora Konsultasi" <${smtpUser}>`,
          to: RECEIVER_EMAIL,
          replyTo: email,
          subject: subjectLine,
          text: textContent,
          html: htmlContent,
        });

        res.json({ ok: true, status: 'sent', channel: 'smtp' });
        return;
      } catch (err) {
        console.error('SMTP email delivery failed:', err);
      }
    }

    // 2. Resend API when configured
    const resendKey = process.env.RESEND_API_KEY?.trim();
    if (resendKey) {
      try {
        const resendRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${resendKey}`,
          },
          body: JSON.stringify({
            from: 'Nexora Website <onboarding@resend.dev>',
            to: [RECEIVER_EMAIL],
            reply_to: email,
            subject: subjectLine,
            text: textContent,
            html: htmlContent,
          }),
        });

        if (resendRes.ok) {
          res.json({ ok: true, status: 'sent', channel: 'resend' });
          return;
        }
        const errBody = await resendRes.text();
        console.error('Resend API delivery failed:', errBody);
      } catch (err) {
        console.error('Resend API request error:', err);
      }
    }

    // 3. Server-side FormSubmit Relay (prevents iframe origin blocks & verifies real status)
    try {
      const origin = getSafeOrigin();
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);

      const fsRes = await fetch(
        `https://formsubmit.co/ajax/${encodeURIComponent(RECEIVER_EMAIL)}`,
        {
          method: 'POST',
          signal: controller.signal,
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Origin: origin,
            Referer: `${origin}/`,
            'User-Agent': 'NexoraWebsite/1.0',
          },
          body: JSON.stringify({
            _replyto: email,
            _subject: subjectLine,
            'Waktu Masuk': submittedAt,
            'Nama Lengkap': name,
            'Alamat Email': email,
            'Nomor WhatsApp': `${whatsapp} (${waLink})`,
            'Layanan Diminati': serviceLabel,
            'Rencana Mulai': timelineLabel,
            'Cerita Kebutuhan Usaha': message || 'Tidak ada catatan tambahan',
            _template: 'table',
            _captcha: 'false',
          }),
        }
      );

      clearTimeout(timeout);

      const rawText = await fsRes.text();
      let fsJson: { success?: boolean | string; message?: string } = {};
      try {
        fsJson = JSON.parse(rawText);
      } catch {
        fsJson = { success: false, message: rawText };
      }

      const isSuccess = fsRes.ok && (fsJson.success === true || fsJson.success === 'true');
      if (isSuccess) {
        res.json({ ok: true, status: 'sent', channel: 'formsubmit' });
        return;
      }

      const msgLower = String(fsJson.message || '').toLowerCase();
      if (msgLower.includes('activation') || msgLower.includes('activate')) {
        res.status(202).json({
          ok: false,
          status: 'activation_required',
          message:
            'Penerima email (nexoraofficially0@gmail.com) perlu mengklik tautan aktivasi sekali saja di kotak masuk/spam dari FormSubmit, atau kirim langsung melalui WhatsApp/Aplikasi Email di bawah agar data Anda langsung diterima.',
        });
        return;
      }

      res.status(502).json({
        ok: false,
        status: 'delivery_failed',
        message:
          fsRes.status >= 500
            ? 'Layanan pengirim email otomatis sedang mengalami gangguan. Klik tombol di bawah untuk langsung mengirim lewat Aplikasi Email atau WhatsApp tanpa mengetik ulang.'
            : 'Pengiriman otomatis ke email belum berhasil. Silakan klik tombol di bawah untuk langsung mengirim lewat Aplikasi Email atau WhatsApp.',
      });
    } catch (err) {
      console.error('FormSubmit server relay failed:', err);
      res.status(502).json({
        ok: false,
        status: 'delivery_failed',
        message:
          'Koneksi ke layanan email sedang terganggu. Silakan klik tombol di bawah untuk langsung mengirim lewat Aplikasi Email atau WhatsApp.',
      });
    }
  });

  // Serve Open Graph thumbnail & icon assets cleanly with crawler-friendly headers
  const publicDir = path.join(__dirname, 'public');
  app.get(
    ['/thumbnail.jpg', '/og-thumbnail.jpg', '/og-thumbnail-square.jpg', '/favicon.svg'],
    (req: Request, res: Response) => {
      const fileName = req.path.replace(/^\/+/, '');
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.sendFile(path.join(publicDir, fileName));
    }
  );

  const isHomeRoute = (reqPath: string) => {
    const normalized = reqPath.replace(/\/+$/, '') || '/';
    return normalized === '/' || normalized === '/index.html';
  };

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });

    app.get('*', async (req: Request, res: Response, next: NextFunction) => {
      const acceptHeader = req.headers.accept || '';
      const hasFileExtension = /\.[a-zA-Z0-9]+$/.test(req.path) && !req.path.endsWith('.html');
      const isInternalVite =
        req.path.startsWith('/api/') ||
        req.path.startsWith('/@') ||
        req.path.startsWith('/src/') ||
        req.path.startsWith('/node_modules/');

      if (isInternalVite || hasFileExtension || !acceptHeader.includes('text/html')) {
        next();
        return;
      }

      try {
        const templatePath = path.join(__dirname, 'index.html');
        const template = await fs.readFile(templatePath, 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, template);
        const finalHtml = injectOriginIntoHtml(transformed, resolveRequestOrigin(req));
        const statusCode = isHomeRoute(req.path) ? 200 : 404;
        res.status(statusCode).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(finalHtml);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });

    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    const cachedDistHtml = await fs.readFile(path.join(distDir, 'index.html'), 'utf-8');
    app.use(express.static(distDir, { index: false }));
    app.get('*', (req: Request, res: Response) => {
      const finalHtml = injectOriginIntoHtml(cachedDistHtml, resolveRequestOrigin(req));
      const statusCode = isHomeRoute(req.path) ? 200 : 404;
      res.status(statusCode).set({ 'Content-Type': 'text/html; charset=utf-8' }).send(finalHtml);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
