"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { signIn } from "next-auth/react";
import { usePathname, useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  MapPin,
  ShieldCheck,
  Truck,
  Users,
  X,
} from "lucide-react";

declare global {
  interface Window {
    grecaptcha?: {
      ready: (cb: () => void) => void;
      render: (
        el: HTMLElement,
        opts: {
          sitekey: string;
          callback: (token: string) => void;
          "expired-callback": () => void;
        }
      ) => number;
      reset: (id?: number) => void;
    };
  }
}

const DEMO_ACCOUNTS = [
  { label: "Warga", email: "warga@bandungbersih.id", desc: "Peta, Lapor Sampah, Marketplace" },
  { label: "Admin TPS", email: "admintps@bandungbersih.id", desc: "Input Setoran/CSV, Booking Truk" },
  { label: "Pemantau DLH", email: "pemantau@dlh.bandung.go.id", desc: "Peringkat TPS, Ekspor, Laporan" },
  { label: "Super Admin", email: "superadmin@bandungbersih.id", desc: "Akses Penuh & Metadata AI" },
];

const ROLE_HIGHLIGHTS = [
  {
    icon: Users,
    title: "Warga Bandung",
    desc: "Cek TPS terdekat, lapor sampah liar, dan belanja produk daur ulang.",
  },
  {
    icon: Truck,
    title: "Admin TPS",
    desc: "Catat setoran harian atau CSV, atur antrean truk, dan jual hasil olahan.",
  },
  {
    icon: ShieldCheck,
    title: "Pemantau DLH",
    desc: "Pantau peringkat kinerja TPS, tindak lanjut laporan, dan ekspor data.",
  },
];

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  googleEnabled: boolean;
  recaptchaSiteKey: string;
}

export function LoginModal({
  isOpen,
  onClose,
  googleEnabled,
  recaptchaSiteKey,
}: LoginModalProps) {
  const router = useRouter();
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const captchaContainerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<number | null>(null);

  const [mode, setMode] = useState<"login" | "forgot">("login");

  // Login state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [recaptchaToken, setRecaptchaToken] = useState("");
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const [offlineFallback, setOfflineFallback] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginNotice, setLoginNotice] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  // Forgot password OTP state
  const [forgotStep, setForgotStep] = useState<"request" | "verify">("request");
  const [forgotEmail, setForgotEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [forgotError, setForgotError] = useState<string | null>(null);
  const [forgotStatus, setForgotStatus] = useState<string | null>(null);
  const [devOtpPreview, setDevOtpPreview] = useState<string | null>(null);
  const [forgotLoading, setForgotLoading] = useState(false);

  // Sync native <dialog> open/close state
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
      if (typeof window !== "undefined" && window.grecaptcha) {
        setScriptLoaded(true);
      }
      if (widgetIdRef.current !== null && window.grecaptcha) {
        try {
          window.grecaptcha.reset(widgetIdRef.current);
        } catch {
          // ignore stale widget reset
        }
        setRecaptchaToken("");
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Render Google reCAPTCHA v2 checkbox cleanly when modal is open in login mode
  useEffect(() => {
    if (!isOpen || mode !== "login") {
      return;
    }
    const container = captchaContainerRef.current;
    if (!container) return;

    const grecaptcha = typeof window !== "undefined" ? window.grecaptcha : undefined;
    if (!scriptLoaded && !grecaptcha) return;
    if (!grecaptcha) return;
    if (widgetIdRef.current !== null) return;

    let cancelled = false;
    try {
      grecaptcha.ready(() => {
        if (cancelled || !captchaContainerRef.current || widgetIdRef.current !== null || !window.grecaptcha) {
          return;
        }
        if (captchaContainerRef.current.childElementCount > 0) {
          captchaContainerRef.current.innerHTML = "";
        }
        widgetIdRef.current = window.grecaptcha.render(captchaContainerRef.current, {
          sitekey: recaptchaSiteKey,
          callback: (token: string) => setRecaptchaToken(token),
          "expired-callback": () => setRecaptchaToken(""),
        });
      });
    } catch {
      setOfflineFallback(true);
    }

    return () => {
      cancelled = true;
    };
  }, [isOpen, mode, scriptLoaded, recaptchaSiteKey]);

  // Reset widget ref when leaving login mode so container re-renders cleanly on return
  useEffect(() => {
    if (mode !== "login") {
      widgetIdRef.current = null;
      setRecaptchaToken("");
    }
  }, [mode]);

  function openForgotMode() {
    setMode("forgot");
    setForgotStep("request");
    setForgotEmail(email.trim());
    setOtpCode("");
    setNewPassword("");
    setForgotError(null);
    setForgotStatus(null);
    setDevOtpPreview(null);
  }

  function backToLogin(prefillEmail?: string, successNotice?: string) {
    setMode("login");
    setLoginError(null);
    if (prefillEmail) {
      setEmail(prefillEmail);
    }
    setPassword("");
    setLoginNotice(successNotice ?? null);
  }

  function handleDialogBackdropClick(e: React.MouseEvent<HTMLDialogElement>) {
    if (e.target === dialogRef.current) {
      onClose();
    }
  }

  async function handleLoginSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoginError(null);
    setLoginNotice(null);

    if (!recaptchaToken) {
      setLoginError("Selesaikan verifikasi Google reCAPTCHA terlebih dahulu untuk mencegah bot.");
      return;
    }

    setLoginLoading(true);
    try {
      const res = await signIn("credentials", {
        email: email.trim(),
        password,
        recaptchaToken,
        redirect: false,
      });

      if (!res || res.error) {
        setLoginError("Email, kata sandi, atau verifikasi reCAPTCHA tidak valid.");
        if (widgetIdRef.current !== null && window.grecaptcha) {
          try {
            window.grecaptcha.reset(widgetIdRef.current);
          } catch {
            // ignore
          }
          setRecaptchaToken("");
        }
        return;
      }

      setPassword("");
      setRecaptchaToken("");
      onClose();
      if (pathname === "/") {
        router.push("/dashboard");
      }
      router.refresh();
    } finally {
      setLoginLoading(false);
    }
  }

  async function handleRequestOtp(e: React.FormEvent) {
    e.preventDefault();
    setForgotError(null);
    setForgotStatus(null);
    setDevOtpPreview(null);
    setForgotLoading(true);

    try {
      const res = await fetch("/api/auth/forgot-password/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        delivery?: "email" | "dev_preview";
        devOtp?: string;
        message?: string;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setForgotError(data.error || "Gagal mengirim kode OTP.");
        return;
      }

      setForgotStatus(data.message || "Kode OTP 6 digit telah dikirim ke email Anda.");
      setDevOtpPreview(data.delivery === "dev_preview" && data.devOtp ? data.devOtp : null);
      setOtpCode("");
      setNewPassword("");
      setForgotStep("verify");
    } catch {
      setForgotError("Tidak dapat terhubung ke server. Coba lagi sesaat lagi.");
    } finally {
      setForgotLoading(false);
    }
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    setForgotError(null);
    setForgotLoading(true);

    try {
      const res = await fetch("/api/auth/forgot-password/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: forgotEmail.trim(),
          otp: otpCode.trim(),
          newPassword,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setForgotError(data.error || "Gagal memperbarui kata sandi.");
        return;
      }

      backToLogin(
        forgotEmail.trim(),
        data.message || "Kata sandi berhasil diperbarui. Silakan masuk dengan kata sandi baru Anda."
      );
    } catch {
      setForgotError("Tidak dapat terhubung ke server. Coba lagi sesaat lagi.");
    } finally {
      setForgotLoading(false);
    }
  }

  return (
    <>
      <Script
        src="https://www.google.com/recaptcha/api.js?render=explicit"
        strategy="afterInteractive"
        onLoad={() => setScriptLoaded(true)}
        onError={() => setOfflineFallback(true)}
      />

      <dialog
        ref={dialogRef}
        aria-labelledby="login-modal-title"
        onCancel={(e) => {
          e.preventDefault();
          onClose();
        }}
        onClick={handleDialogBackdropClick}
        className="m-auto w-[calc(100%-1.5rem)] max-w-4xl overflow-hidden rounded-xl border border-[#D1DDD9] bg-[#FFFFFF] p-0 text-[#1B2A28] shadow-xl"
      >
        <div className="grid md:grid-cols-12">
          {/* Left Brand Panel */}
          <aside className="surface-dark relative flex flex-col justify-between overflow-hidden bg-[#1D5C53] p-6 text-[#FFFFFF] sm:p-8 md:col-span-5">
            {/* Subtle topographic contour accent (no glow, no orbs) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 360 520"
              fill="none"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.11]"
              preserveAspectRatio="xMidYMid slice"
            >
              <path
                d="M-30 90 C 60 40, 140 130, 230 95 C 290 72, 330 35, 390 65"
                stroke="#E6F2EF"
                strokeWidth="1.25"
              />
              <path
                d="M-30 140 C 70 90, 160 185, 250 145 C 310 118, 340 85, 390 115"
                stroke="#E6F2EF"
                strokeWidth="1.25"
              />
              <path
                d="M-30 205 C 85 155, 175 245, 270 200 C 325 175, 355 150, 395 175"
                stroke="#E6F2EF"
                strokeWidth="1.25"
              />
              <path
                d="M-40 315 C 50 265, 130 345, 225 310 C 300 282, 340 245, 395 275"
                stroke="#E6F2EF"
                strokeWidth="1.25"
              />
              <path
                d="M-40 380 C 60 335, 145 415, 245 375 C 315 347, 345 315, 395 345"
                stroke="#E6F2EF"
                strokeWidth="1.25"
              />
              <path
                d="M-30 450 C 75 410, 170 480, 275 445 C 330 426, 360 405, 395 425"
                stroke="#E6F2EF"
                strokeWidth="1.25"
              />
            </svg>

            <div className="relative z-10">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E6F2EF] text-[#1D5C53]">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <div className="text-lg font-extrabold tracking-tight text-[#FFFFFF]">
                    BandungBersih GIS
                  </div>
                  <div className="text-[11px] font-medium text-[#E6F2EF]">
                    Portal Layanan Wilayah 32.73 &amp; 32.04
                  </div>
                </div>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-[#E6F2EF]">
                Sistem Geospasial Pengelolaan Sampah Kota &amp; Kabupaten Bandung
              </p>

              <ul className="mt-6 space-y-3.5 border-t border-white/15 pt-5">
                {ROLE_HIGHLIGHTS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.title} className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-[#E6F2EF]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div>
                        <div className="text-xs font-bold text-[#FFFFFF]">{item.title}</div>
                        <p className="mt-0.5 text-xs leading-snug text-[#E6F2EF]/90">
                          {item.desc}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="relative z-10 mt-6 border-t border-white/15 pt-4 text-[11px] font-medium text-[#E6F2EF]/85">
              Akses terverifikasi · Satu pintu untuk Warga, TPS, dan DLH
            </div>
          </aside>

          {/* Right Form Panel */}
          <div className="max-h-[88vh] overflow-y-auto bg-[#FFFFFF] p-6 sm:p-8 md:col-span-7">
            <div className="mb-5 flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#E6F2EF] px-2.5 py-1 text-xs font-semibold text-[#1D5C53]">
                  {mode === "login" ? (
                    <>
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Dilindungi Google reCAPTCHA</span>
                    </>
                  ) : (
                    <>
                      <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Verifikasi OTP Email</span>
                    </>
                  )}
                </span>
                <h2
                  id="login-modal-title"
                  className="mt-2.5 text-2xl font-extrabold tracking-tight text-[#1B2A28]"
                >
                  {mode === "login" ? "Masuk ke Akun Anda" : "Lupa Kata Sandi"}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup popup masuk"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] text-[#4B5E5B] transition-colors duration-150 hover:border-[#1D5C53] hover:bg-[#E6F2EF] hover:text-[#1D5C53]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {mode === "login" ? (
              <div>
                {loginNotice && (
                  <div
                    role="status"
                    className="mb-4 flex items-start gap-2 rounded-lg border border-[#1D5C53] bg-[#E6F2EF] p-3 text-xs font-medium text-[#1D5C53]"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{loginNotice}</span>
                  </div>
                )}

                {loginError && (
                  <div
                    role="alert"
                    className="mb-4 flex items-start gap-2 rounded-lg border border-[#B91C1C] bg-[#FEF2F2] p-3 text-xs font-medium text-[#B91C1C]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{loginError}</span>
                  </div>
                )}

                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="modal-login-email"
                      className="mb-1 block text-sm font-medium text-[#1B2A28]"
                    >
                      Alamat Email{" "}
                      <span aria-hidden="true" className="text-[#B91C1C]">
                        *
                      </span>
                    </label>
                    <input
                      id="modal-login-email"
                      name="email"
                      type="email"
                      required
                      autoComplete="username"
                      spellCheck={false}
                      enterKeyHint="next"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nama@bandungbersih.id"
                      className="min-h-[46px] w-full rounded-lg border border-[#D1DDD9] bg-[#FFFFFF] px-3.5 text-base text-[#1B2A28]"
                    />
                  </div>

                  <div>
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <label
                        htmlFor="modal-login-password"
                        className="text-sm font-medium text-[#1B2A28]"
                      >
                        Kata Sandi{" "}
                        <span aria-hidden="true" className="text-[#B91C1C]">
                          *
                        </span>
                      </label>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          aria-pressed={showPassword}
                          onClick={() => setShowPassword((v) => !v)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D5C53] transition-colors duration-150 hover:underline"
                        >
                          {showPassword ? (
                            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          <span>{showPassword ? "Sembunyikan" : "Tampilkan"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={openForgotMode}
                          className="text-xs font-semibold text-[#D97706] transition-colors duration-150 hover:text-[#B45309] hover:underline"
                        >
                          Lupa kata sandi?
                        </button>
                      </div>
                    </div>
                    <input
                      id="modal-login-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={6}
                      autoComplete="current-password"
                      enterKeyHint="done"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="min-h-[46px] w-full rounded-lg border border-[#D1DDD9] bg-[#FFFFFF] px-3.5 text-base text-[#1B2A28]"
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
                          onChange={(e) =>
                            setRecaptchaToken(e.target.checked ? "dev-recaptcha-bypass" : "")
                          }
                          className="h-4 w-4 accent-[#D97706]"
                        />
                        <span>Verifikasi anti-bot (mode dev lokal offline)</span>
                      </label>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={loginLoading}
                    aria-busy={loginLoading}
                    className="min-h-[46px] w-full rounded-lg bg-[#D97706] px-5 py-2.5 text-sm font-bold text-[#FFFFFF] transition-colors duration-150 hover:bg-[#B45309] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loginLoading ? "Memverifikasi..." : "Masuk Sekarang"}
                  </button>
                </form>

                {/* Google OAuth */}
                <div className="my-4 flex items-center gap-3 text-xs text-[#4B5E5B]">
                  <span className="h-px flex-1 bg-[#D1DDD9]" />
                  <span>atau</span>
                  <span className="h-px flex-1 bg-[#D1DDD9]" />
                </div>

                <button
                  type="button"
                  disabled={!googleEnabled}
                  onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg border border-[#1D5C53] bg-[#FFFFFF] px-4 py-2.5 text-sm font-semibold text-[#1D5C53] transition-colors duration-150 hover:bg-[#E6F2EF] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span>Masuk dengan Google</span>
                </button>
                {!googleEnabled && (
                  <p className="mt-1.5 text-center text-[11px] text-[#4B5E5B]">
                    Isi <code>GOOGLE_CLIENT_ID</code> &amp; <code>GOOGLE_CLIENT_SECRET</code> di{" "}
                    <code>.env</code> untuk mengaktifkan OAuth Google.
                  </p>
                )}

                {/* Compact Demo Account Quick-Fill */}
                <div className="mt-5 rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] p-3.5">
                  <div className="text-xs font-bold text-[#1B2A28]">
                    Akun Demo 4 Role (Kata Sandi: <code>Password123!</code>)
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {DEMO_ACCOUNTS.map((acc) => (
                      <button
                        key={acc.email}
                        type="button"
                        onClick={() => {
                          setEmail(acc.email);
                          setPassword("Password123!");
                          setLoginError(null);
                        }}
                        className="rounded-lg border border-[#D1DDD9] bg-[#FFFFFF] px-2.5 py-2 text-left transition-colors duration-150 hover:border-[#1D5C53] hover:bg-[#E6F2EF]"
                      >
                        <div className="text-xs font-bold text-[#1D5C53]">{acc.label}</div>
                        <div className="mt-0.5 line-clamp-1 text-[11px] text-[#4B5E5B]">
                          {acc.desc}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div>
                {forgotError && (
                  <div
                    role="alert"
                    className="mb-4 flex items-start gap-2 rounded-lg border border-[#B91C1C] bg-[#FEF2F2] p-3 text-xs font-medium text-[#B91C1C]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{forgotError}</span>
                  </div>
                )}

                {forgotStep === "request" ? (
                  <form onSubmit={handleRequestOtp} className="space-y-4">
                    <p className="text-sm text-[#4B5E5B]">
                      Masukkan email akun Anda untuk menerima kode OTP 6 digit. Kode berlaku selama
                      10 menit.
                    </p>

                    <div>
                      <label
                        htmlFor="modal-forgot-email"
                        className="mb-1 block text-sm font-medium text-[#1B2A28]"
                      >
                        Alamat Email Terdaftar{" "}
                        <span aria-hidden="true" className="text-[#B91C1C]">
                          *
                        </span>
                      </label>
                      <input
                        id="modal-forgot-email"
                        name="forgotEmail"
                        type="email"
                        required
                        autoComplete="email"
                        spellCheck={false}
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        placeholder="nama@bandungbersih.id"
                        className="min-h-[46px] w-full rounded-lg border border-[#D1DDD9] bg-[#FFFFFF] px-3.5 text-base text-[#1B2A28]"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={forgotLoading}
                      aria-busy={forgotLoading}
                      className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#D97706] px-5 py-2.5 text-sm font-bold text-[#FFFFFF] transition-colors duration-150 hover:bg-[#B45309] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      <span>{forgotLoading ? "Mengirim OTP..." : "Kirim Kode OTP"}</span>
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleResetPassword} className="space-y-4">
                    {forgotStatus && (
                      <div
                        role="status"
                        className="flex items-start gap-2 rounded-lg border border-[#1D5C53] bg-[#E6F2EF] p-3 text-xs font-medium text-[#1D5C53]"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{forgotStatus}</span>
                      </div>
                    )}

                    {devOtpPreview && (
                      <div className="rounded-lg border border-[#1D5C53]/30 bg-[#E6F2EF] p-3.5">
                        <div className="text-xs font-semibold text-[#1D5C53]">
                          Pratinjau Kode OTP (Mode Dev Lokal)
                        </div>
                        <div className="mt-1.5 font-mono text-2xl font-extrabold tracking-[0.25em] tabular-nums text-[#1B2A28]">
                          {devOtpPreview}
                        </div>
                        <p className="mt-1.5 text-[11px] leading-relaxed text-[#4B5E5B]">
                          Isi <code>SMTP_HOST</code>, <code>SMTP_USER</code>, dan{" "}
                          <code>SMTP_PASS</code> di <code>.env</code> untuk pengiriman langsung ke
                          inbox email.
                        </p>
                      </div>
                    )}

                    <div className="rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] px-3.5 py-2.5 text-xs text-[#4B5E5B]">
                      Email target:{" "}
                      <strong className="font-semibold text-[#1B2A28]">{forgotEmail}</strong>
                    </div>

                    <div>
                      <label
                        htmlFor="modal-otp-code"
                        className="mb-1 block text-sm font-medium text-[#1B2A28]"
                      >
                        Kode OTP (6 Digit){" "}
                        <span aria-hidden="true" className="text-[#B91C1C]">
                          *
                        </span>
                      </label>
                      <input
                        id="modal-otp-code"
                        name="otp"
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={6}
                        pattern="\d{6}"
                        required
                        value={otpCode}
                        onChange={(e) =>
                          setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                        }
                        placeholder="000000"
                        className="min-h-[46px] w-full rounded-lg border border-[#D1DDD9] bg-[#FFFFFF] px-3.5 font-mono text-lg tracking-[0.25em] tabular-nums text-[#1B2A28]"
                      />
                    </div>

                    <div>
                      <div className="mb-1 flex items-center justify-between">
                        <label
                          htmlFor="modal-new-password"
                          className="text-sm font-medium text-[#1B2A28]"
                        >
                          Kata Sandi Baru{" "}
                          <span aria-hidden="true" className="text-[#B91C1C]">
                            *
                          </span>
                        </label>
                        <button
                          type="button"
                          aria-pressed={showNewPassword}
                          onClick={() => setShowNewPassword((v) => !v)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D5C53] transition-colors duration-150 hover:underline"
                        >
                          {showNewPassword ? (
                            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          <span>{showNewPassword ? "Sembunyikan" : "Tampilkan"}</span>
                        </button>
                      </div>
                      <input
                        id="modal-new-password"
                        name="newPassword"
                        type={showNewPassword ? "text" : "password"}
                        required
                        minLength={8}
                        autoComplete="new-password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Minimal 8 karakter"
                        className="min-h-[46px] w-full rounded-lg border border-[#D1DDD9] bg-[#FFFFFF] px-3.5 text-base text-[#1B2A28]"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={forgotLoading}
                      aria-busy={forgotLoading}
                      className="min-h-[46px] w-full rounded-lg bg-[#D97706] px-5 py-2.5 text-sm font-bold text-[#FFFFFF] transition-colors duration-150 hover:bg-[#B45309] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {forgotLoading ? "Menyimpan..." : "Simpan Kata Sandi Baru"}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setForgotStep("request");
                        setForgotError(null);
                      }}
                      className="min-h-[40px] w-full rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] px-4 py-2 text-xs font-semibold text-[#4B5E5B] transition-colors duration-150 hover:border-[#1D5C53] hover:text-[#1D5C53]"
                    >
                      Ganti Email atau Kirim Ulang Kode OTP
                    </button>
                  </form>
                )}

                <div className="mt-5 border-t border-[#D1DDD9] pt-4">
                  <button
                    type="button"
                    onClick={() => backToLogin()}
                    className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[#1D5C53] transition-colors duration-150 hover:underline"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Kembali ke Masuk</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
