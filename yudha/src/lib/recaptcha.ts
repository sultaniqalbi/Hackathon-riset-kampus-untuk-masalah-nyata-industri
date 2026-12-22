const GOOGLE_DEV_TEST_SECRET = "6LeIxAcTAAAAAGG-vFI1TnRWxMZNFuojJ4WifJWe";

export async function verifyRecaptchaToken(token?: string | null): Promise<{
  ok: boolean;
  reason?: string;
}> {
  if (!token || token.trim().length < 10) {
    return { ok: false, reason: "Verifikasi CAPTCHA wajib diselesaikan terlebih dahulu." };
  }

  const isProd = process.env.NODE_ENV === "production";
  const envSecret = process.env.RECAPTCHA_SECRET_KEY?.trim();

  if (isProd && !envSecret) {
    return { ok: false, reason: "Verifikasi reCAPTCHA belum dikonfigurasi pada server." };
  }

  const secret = envSecret || GOOGLE_DEV_TEST_SECRET;
  const isDevTestKey = !isProd && secret === GOOGLE_DEV_TEST_SECRET;

  // Fallback offline hanya saat development lokal menggunakan test key resmi Google
  if (isDevTestKey && token === "dev-recaptcha-bypass") {
    return { ok: true };
  }

  try {
    const body = new URLSearchParams({ secret, response: token });
    const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      if (isDevTestKey) return { ok: true };
      return { ok: false, reason: "Layanan verifikasi reCAPTCHA tidak merespons." };
    }
    const data = (await res.json()) as { success?: boolean; "error-codes"?: string[] };
    if (!data.success) {
      return { ok: false, reason: "CAPTCHA tidak valid atau kedaluwarsa. Coba ulangi." };
    }
    return { ok: true };
  } catch {
    if (isDevTestKey) return { ok: true };
    return { ok: false, reason: "Gagal menghubungi server Google reCAPTCHA." };
  }
}
