export async function verifyRecaptchaToken(
  token?: string | null
): Promise<{ ok: boolean; reason?: string }> {
  const cleanToken = (token || "").trim();
  if (!cleanToken) {
    return { ok: false, reason: "Centang verifikasi 'Saya bukan robot' terlebih dahulu." };
  }

  const secret = (process.env.RECAPTCHA_SECRET_KEY || "").trim();
  if (!secret) {
    return {
      ok: false,
      reason: "RECAPTCHA_SECRET_KEY belum dikonfigurasi pada server.",
    };
  }

  try {
    const body = new URLSearchParams({
      secret,
      response: cleanToken,
    });

    const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
      cache: "no-store",
    });

    if (!res.ok) {
      return { ok: false, reason: "Gagal menghubungi layanan verifikasi Google reCAPTCHA." };
    }

    const data = (await res.json()) as { success?: boolean; "error-codes"?: string[] };
    if (!data.success) {
      return {
        ok: false,
        reason: "Verifikasi reCAPTCHA gagal atau kedaluwarsa. Silakan centang ulang.",
      };
    }

    return { ok: true };
  } catch {
    return { ok: false, reason: "Terjadi gangguan jaringan saat verifikasi reCAPTCHA." };
  }
}
