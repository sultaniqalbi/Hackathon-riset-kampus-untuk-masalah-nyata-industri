import crypto from "node:crypto";
import nodemailer from "nodemailer";

export type OtpDeliveryResult =
  | { delivered: true; mode: "email" }
  | { delivered: false; mode: "dev_preview" }
  | { delivered: false; mode: "unconfigured" };

function getOtpSecret(): string {
  const secret = process.env.AUTH_SECRET?.trim();
  if (secret) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET wajib disetel di lingkungan produksi.");
  }
  return "geosirkul-dev-otp-secret";
}

export function hashOtpCode(email: string, code: string): string {
  return crypto
    .createHmac("sha256", getOtpSecret())
    .update(`${email.toLowerCase().trim()}:${code}`)
    .digest("hex");
}

export function verifyOtpHash(email: string, code: string, storedHash: string): boolean {
  const expected = Buffer.from(hashOtpCode(email, code), "hex");
  const actual = Buffer.from(storedHash, "hex");
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function sendOtpEmail(toEmail: string, code: string): Promise<OtpDeliveryResult> {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();

  if (!host || !user || !pass) {
    if (process.env.NODE_ENV !== "production") {
      return { delivered: false, mode: "dev_preview" };
    }
    return { delivered: false, mode: "unconfigured" };
  }

  const port = Number(process.env.SMTP_PORT || 587);
  const from = process.env.SMTP_FROM?.trim() || `GeoSirkul <${user}>`;

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  const html = `
    <div style="font-family: 'Host Grotesk', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #F9FBF9; padding: 24px; color: #1B2A28;">
      <div style="max-width: 480px; margin: 0 auto; background: #FFFFFF; border: 1px solid #D1DDD9; border-radius: 12px; overflow: hidden;">
        <div style="background: #1D5C53; padding: 20px 24px; color: #FFFFFF;">
          <div style="font-size: 16px; font-weight: 700; letter-spacing: -0.02em;">GeoSirkul</div>
          <div style="font-size: 12px; color: #E6F2EF; margin-top: 4px;">Pemulihan Kata Sandi Akun</div>
        </div>
        <div style="padding: 24px;">
          <p style="margin: 0 0 12px; font-size: 14px; line-height: 1.6; color: #1B2A28;">
            Halo, kami menerima permintaan pengaturan ulang kata sandi untuk akun <strong>${escapeHtml(toEmail)}</strong>.
          </p>
          <p style="margin: 0 0 16px; font-size: 14px; line-height: 1.6; color: #4B5E5B;">
            Gunakan kode OTP 6 digit berikut pada popup masuk GeoSirkul. Kode berlaku selama <strong>10 menit</strong>.
          </p>
          <div style="background: #E6F2EF; border: 1px solid #D1DDD9; border-radius: 8px; padding: 16px; text-align: center; margin-bottom: 16px;">
            <span style="font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 28px; font-weight: 800; letter-spacing: 0.25em; color: #1D5C53;">${code}</span>
          </div>
          <p style="margin: 0; font-size: 12px; line-height: 1.5; color: #4B5E5B;">
            Jangan bagikan kode ini kepada siapa pun. Jika Anda tidak meminta pengaturan ulang kata sandi, abaikan email ini.
          </p>
        </div>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from,
    to: toEmail,
    subject: `[GeoSirkul] Kode OTP Atur Ulang Kata Sandi: ${code}`,
    text: `Kode OTP atur ulang kata sandi GeoSirkul Anda adalah ${code}. Berlaku selama 10 menit. Jangan bagikan kode ini kepada siapa pun.`,
    html,
  });

  return { delivered: true, mode: "email" };
}

export async function sendAdminReportAlertEmail(params: {
  recipients: string[];
  title: string;
  locationName: string;
  reporterName: string;
}): Promise<void> {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  if (!host || !user || !pass || params.recipients.length === 0) return;

  try {
    const port = Number(process.env.SMTP_PORT || 587);
    const from = process.env.SMTP_FROM?.trim() || `GeoSirkul <${user}>`;
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });

    await transporter.sendMail({
      from,
      to: params.recipients.join(", "),
      subject: `[GeoSirkul] Laporan Sampah Baru: ${params.title}`,
      text: `Laporan baru dari ${params.reporterName} di ${params.locationName}. Wajib ditindaklanjuti dalam 2x24 jam di https://geosirkul.web.id/laporan`,
    });
  } catch (err) {
    console.warn("[mailer] admin report alert skipped:", err);
  }
}
