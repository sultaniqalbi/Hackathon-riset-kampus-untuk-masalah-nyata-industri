"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, ShieldCheck, AlertCircle } from "lucide-react";

declare global {
  interface Window {
    grecaptcha?: {
      ready: (cb: () => void) => void;
      render: (
        el: HTMLElement,
        opts: { sitekey: string; callback: (token: string) => void; "expired-callback": () => void }
      ) => number;
      reset: (id?: number) => void;
    };
  }
}

const DEMO_ACCOUNTS = [
  { label: "Warga", email: "warga@bandungbersih.id", desc: "Peta, Lapor Sampah, Marketplace" },
  { label: "Admin TPS", email: "admintps@bandungbersih.id", desc: "Input Setoran/CSV, Booking Truk, Seller" },
  { label: "Pemantau DLH", email: "pemantau@dlh.bandung.go.id", desc: "Peringkat TPS, Ekspor PDF/CSV, Terima Laporan" },
  { label: "Super Admin", email: "superadmin@bandungbersih.id", desc: "Akses Penuh & Metadata AI" },
];

export function LoginClient({
  googleEnabled,
  recaptchaSiteKey,
}: {
  googleEnabled: boolean;
  recaptchaSiteKey: string;
}) {
  const router = useRouter();
  const captchaContainerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<number | null>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [recaptchaToken, setRecaptchaToken] = useState("");
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const [offlineFallback, setOfflineFallback] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!scriptLoaded || !captchaContainerRef.current || !window.grecaptcha) return;
    if (widgetIdRef.current !== null) return;
    try {
      window.grecaptcha.ready(() => {
        if (!captchaContainerRef.current || widgetIdRef.current !== null || !window.grecaptcha) return;
        widgetIdRef.current = window.grecaptcha.render(captchaContainerRef.current, {
          sitekey: recaptchaSiteKey,
          callback: (token: string) => setRecaptchaToken(token),
          "expired-callback": () => setRecaptchaToken(""),
        });
      });
    } catch {
      setOfflineFallback(true);
    }
  }, [scriptLoaded, recaptchaSiteKey]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!recaptchaToken) {
      setError("Selesaikan verifikasi Google reCAPTCHA terlebih dahulu untuk mencegah bot.");
      return;
    }
    setLoading(true);
    try {
      const res = await signIn("credentials", {
        email,
        password,
        recaptchaToken,
        redirect: false,
      });
      if (!res || res.error) {
        setError("Email, kata sandi, atau verifikasi reCAPTCHA tidak valid.");
        if (widgetIdRef.current !== null && window.grecaptcha) {
          window.grecaptcha.reset(widgetIdRef.current);
          setRecaptchaToken("");
        }
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-6">
      <Script
        src="https://www.google.com/recaptcha/api.js?render=explicit"
        strategy="afterInteractive"
        onLoad={() => setScriptLoaded(true)}
        onError={() => setOfflineFallback(true)}
      />

      <div className="rounded-2xl border border-[#D1DDD9] bg-[#FFFFFF] p-6 sm:p-8 shadow-sm">
        <div className="mb-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F2EF] px-3 py-1 text-xs font-semibold text-[#1D5C53]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Dilindungi Google reCAPTCHA</span>
          </span>
          <h1 className="mt-3 text-2xl font-extrabold text-[#1B2A28]">Masuk ke BandungBersih GIS</h1>
          <p className="mt-1 text-sm text-[#4B5E5B]">Akses fitur sesuai peran Anda (Warga, Admin TPS, Pemantau, Super Admin).</p>
        </div>

        {error && (
          <div role="alert" className="mb-4 flex items-start gap-2 rounded-lg border border-[#B91C1C] bg-[#FEF2F2] p-3 text-xs font-medium text-[#B91C1C]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium text-[#1B2A28]">
              Alamat Email <span aria-hidden="true" className="text-[#B91C1C]">*</span>
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="username"
              spellCheck={false}
              enterKeyHint="next"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@bandungbersih.id"
              className="min-h-[48px] w-full rounded-lg border border-[#D1DDD9] bg-[#FFFFFF] px-3.5 text-base text-[#1B2A28]"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label htmlFor="password" className="text-sm font-medium text-[#1B2A28]">
                Kata Sandi <span aria-hidden="true" className="text-[#B91C1C]">*</span>
              </label>
              <button
                type="button"
                aria-pressed={showPassword}
                onClick={() => setShowPassword((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D5C53] hover:underline"
              >
                {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                <span>{showPassword ? "Sembunyikan" : "Tampilkan"}</span>
              </button>
            </div>
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              minLength={6}
              autoComplete="current-password"
              enterKeyHint="done"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="min-h-[48px] w-full rounded-lg border border-[#D1DDD9] bg-[#FFFFFF] px-3.5 text-base text-[#1B2A28]"
            />
          </div>

          {/* Google reCAPTCHA v2 */}
          <div className="rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] p-3">
            <div ref={captchaContainerRef} />
            {offlineFallback && (
              <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-xs font-medium text-[#1B2A28]">
                <input
                  type="checkbox"
                  checked={recaptchaToken === "dev-recaptcha-bypass"}
                  onChange={(e) => setRecaptchaToken(e.target.checked ? "dev-recaptcha-bypass" : "")}
                  className="h-4 w-4 accent-[#D97706]"
                />
                <span>Verifikasi anti-bot (mode dev lokal offline)</span>
              </label>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            aria-busy={loading}
            className="min-h-[48px] w-full rounded-lg bg-[#D97706] px-5 py-3 text-sm font-bold text-[#FFFFFF] transition duration-200 hover:bg-[#B45309] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Memverifikasi..." : "Masuk Sekarang"}
          </button>
        </form>

        {/* Login via Google */}
        <div className="my-5 flex items-center gap-3 text-xs text-[#4B5E5B]">
          <span className="h-px flex-1 bg-[#D1DDD9]" />
          <span>atau</span>
          <span className="h-px flex-1 bg-[#D1DDD9]" />
        </div>

        <button
          type="button"
          disabled={!googleEnabled}
          onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg border border-[#1D5C53] bg-[#FFFFFF] px-4 py-2.5 text-sm font-semibold text-[#1D5C53] transition hover:bg-[#E6F2EF] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span>Masuk dengan Google</span>
        </button>
        {!googleEnabled && (
          <p className="mt-2 text-center text-[11px] text-[#4B5E5B]">
            Isi <code>GOOGLE_CLIENT_ID</code> &amp; <code>GOOGLE_CLIENT_SECRET</code> di <code>.env</code> untuk mengaktifkan OAuth Google.
          </p>
        )}
      </div>

      {/* Isi Cepat Akun Demo 4 Role */}
      <div className="rounded-xl border border-[#D1DDD9] bg-[#FFFFFF] p-4">
        <div className="text-xs font-bold text-[#1B2A28]">Akun Demo 4 Role (Password: <code>Password123!</code>)</div>
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          {DEMO_ACCOUNTS.map((acc) => (
            <button
              key={acc.email}
              type="button"
              onClick={() => {
                setEmail(acc.email);
                setPassword("Password123!");
              }}
              className="rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] p-2.5 text-left transition hover:border-[#1D5C53] hover:bg-[#E6F2EF]"
            >
              <div className="text-xs font-bold text-[#1D5C53]">{acc.label}</div>
              <div className="mt-0.5 text-[11px] text-[#4B5E5B] line-clamp-1">{acc.desc}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
