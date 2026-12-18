const GOOGLE_DEV_TEST_SECRET = "6LeIxAcTAAAAAGG-vFI1TnRWxMZNFuojJ4WifJWe";

export async function verifyRecaptchaToken(token?: string | null): Promise<{
  ok: boolean;
  reason?: string;
}> {
  if (!token || token.trim().length < 10) {
    return { ok: false, reason: "Verifikasi CAPTCHA wajib diselesaikan terlebih dahulu." };
  }

  const secret = process.env.RECAPTCHA_SECRET_KEY || GOOGLE_DEV_TEST_SECRET;
  const isDevTestKey = secret === GOOGLE_DEV_TEST_SECRET;

  // Fallback offline saat development jika menggunakan test key resmi Google
  if (isDevTestKey && token === "dev-recaptcha-bypass" && process.env.NODE_ENV !== "production") {
    return { ok: true };
  }

  try {
    const body = new URLSearchParams({ secret, response: token });
    const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
      cache: "no-store",
    });
    if (!res.ok) {
      if (isDevTestKey && process.env.NODE_ENV !== "production") return { ok: true };
      return { ok: false, reason: "Layanan verifikasi reCAPTCHA tidak merespons." };
    }
    const data = (await res.json()) as { success?: boolean; "error-codes"?: string[] };
    if (!data.success) {
      return { ok: false, reason: "CAPTCHA tidak valid atau kedaluwarsa. Coba ulangi." };
    }
    return { ok: true };
  } catch {
    if (isDevTestKey && process.env.NODE_ENV !== "production") return { ok: true };
    return { ok: false, reason: "Gagal menghubungi server Google reCAPTCHA." };
  }
}
