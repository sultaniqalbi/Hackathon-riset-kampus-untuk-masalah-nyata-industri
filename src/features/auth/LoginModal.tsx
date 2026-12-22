"use client";

import Script from "next/script";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { signIn } from "next-auth/react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { usePathname, useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  RefreshCw,
  ShieldCheck,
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
          size?: "normal" | "compact";
          callback: (token: string) => void;
          "expired-callback": () => void;
        }
      ) => number;
      reset: (id?: number) => void;
    };
  }
}

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  nextPath: string | null;
  googleEnabled: boolean;
  recaptchaSiteKey: string;
}

const IS_DEV = process.env.NODE_ENV !== "production";

function GoogleIcon() {
  return (
    <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3c-1.08.72-2.45 1.15-4.05 1.15-3.12 0-5.77-2.11-6.72-4.96H1.29v3.09A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.28a7.2 7.2 0 0 1 0-4.56V6.63H1.29a12 12 0 0 0 0 10.74l3.99-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.63l3.99 3.09c.95-2.85 3.6-4.97 6.72-4.97Z"
      />
    </svg>
  );
}

const INPUT_CLASS =
  "min-h-[48px] w-full rounded-lg border border-[#D1DDD9] bg-[#FFFFFF] px-3.5 text-base text-[#1B2A28] placeholder:text-[#4B5E5B]/65 transition-colors duration-150 hover:border-[#9EB5AE] focus:border-[#1D5C53] focus:outline-none focus:ring-2 focus:ring-[#1D5C53]/15";

export function LoginModal({
  isOpen,
  onClose,
  nextPath,
  googleEnabled,
  recaptchaSiteKey,
}: LoginModalProps) {
  const router = useRouter();
  const pathname = usePathname();
  const prefersReduced = useReducedMotion();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const emailInputRef = useRef<HTMLInputElement | null>(null);
  const forgotEmailRef = useRef<HTMLInputElement | null>(null);
  const otpInputRef = useRef<HTMLInputElement | null>(null);
  const captchaContainerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<number | null>(null);
  const pressedOutsideRef = useRef(false);

  const [hasOpened, setHasOpened] = useState(false);
  const [isCompactCaptcha, setIsCompactCaptcha] = useState(false);
  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");

  // Login & Register state
  const [regName, setRegName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [recaptchaToken, setRecaptchaToken] = useState("");
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const [widgetMounted, setWidgetMounted] = useState(false);
  const [captchaFailed, setCaptchaFailed] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginNotice, setLoginNotice] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  // Forgot password OTP state (3 tahap: request -> otp -> reset)
  const [forgotStep, setForgotStep] = useState<"request" | "otp" | "reset">("request");
  const [forgotEmail, setForgotEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [forgotError, setForgotError] = useState<string | null>(null);
  const [forgotStatus, setForgotStatus] = useState<string | null>(null);
  const [devOtpPreview, setDevOtpPreview] = useState<string | null>(null);
  const [forgotLoading, setForgotLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Countdown timer for OTP resend
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  // Sync native <dialog> open/close & lifecycle reset
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      setHasOpened(true);
      const compact = typeof window !== "undefined" && window.innerWidth < 420;
      setIsCompactCaptcha(compact);
      if (!dialog.open) {
        dialog.showModal();
      }
      if (typeof window !== "undefined" && window.grecaptcha) {
        setScriptLoaded(true);
      }
      // Focus email input instead of Close X button
      requestAnimationFrame(() => {
        emailInputRef.current?.focus();
      });
    } else {
      if (dialog.open) {
        dialog.close();
      }
      // Clear reCAPTCHA container so reopening after viewport resize uses fresh size
      if (captchaContainerRef.current) {
        captchaContainerRef.current.textContent = "";
      }
      widgetIdRef.current = null;
      setWidgetMounted(false);
      setRecaptchaToken("");
      // Reset transient modal state on close
      setMode("login");
      setLoginError(null);
      setLoginNotice(null);
      setRegName("");
      setPassword("");
      setRegConfirmPassword("");
      setShowPassword(false);
      setForgotStep("request");
      setForgotError(null);
      setForgotStatus(null);
      setDevOtpPreview(null);
      setOtpCode("");
      setNewPassword("");
      setConfirmPassword("");
      setShowNewPassword(false);
    }
  }, [isOpen]);

  // Focus first field when switching modes inside modal
  useEffect(() => {
    if (!isOpen) return;
    requestAnimationFrame(() => {
      if (mode === "login") {
        emailInputRef.current?.focus();
      } else if (forgotStep === "request") {
        forgotEmailRef.current?.focus();
      } else if (forgotStep === "otp") {
        otpInputRef.current?.focus();
      }
    });
  }, [isOpen, mode, forgotStep]);

  // Render Google reCAPTCHA v2 checkbox cleanly when modal is open in login/register mode
  useEffect(() => {
    if (!isOpen || mode === "forgot" || !recaptchaSiteKey) {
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
        if (
          cancelled ||
          !captchaContainerRef.current ||
          widgetIdRef.current !== null ||
          !window.grecaptcha
        ) {
          return;
        }
        if (captchaContainerRef.current.childElementCount > 0) {
          captchaContainerRef.current.textContent = "";
        }
        widgetIdRef.current = window.grecaptcha.render(captchaContainerRef.current, {
          sitekey: recaptchaSiteKey,
          size: isCompactCaptcha ? "compact" : "normal",
          callback: (token: string) => setRecaptchaToken(token),
          "expired-callback": () => setRecaptchaToken(""),
        });
        setWidgetMounted(true);
        setCaptchaFailed(false);
      });
    } catch {
      setCaptchaFailed(true);
    }

    return () => {
      cancelled = true;
    };
  }, [isOpen, mode, scriptLoaded, recaptchaSiteKey, isCompactCaptcha]);

  // Reset widget ref when switching away from login/register or between them so container re-renders cleanly
  useEffect(() => {
    widgetIdRef.current = null;
    setWidgetMounted(false);
    setRecaptchaToken("");
    if (captchaContainerRef.current) {
      captchaContainerRef.current.textContent = "";
    }
  }, [mode]);

  function isPointerOutsideDialog(e: React.PointerEvent<HTMLDialogElement>): boolean {
    const dialog = dialogRef.current;
    if (!dialog) return false;
    const rect = dialog.getBoundingClientRect();
    return (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    );
  }

  function handleDialogPointerDown(e: React.PointerEvent<HTMLDialogElement>) {
    pressedOutsideRef.current = isPointerOutsideDialog(e);
  }

  function handleDialogPointerUp(e: React.PointerEvent<HTMLDialogElement>) {
    if (pressedOutsideRef.current && isPointerOutsideDialog(e)) {
      onClose();
    }
    pressedOutsideRef.current = false;
  }

  function openForgotMode() {
    setMode("forgot");
    setForgotStep("request");
    setForgotEmail(email.trim());
    setOtpCode("");
    setNewPassword("");
    setConfirmPassword("");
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

  async function handleLoginSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoginError(null);
    setLoginNotice(null);

    if (!recaptchaToken) {
      setLoginError("Selesaikan verifikasi Google reCAPTCHA terlebih dahulu.");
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
        const code = (res as { code?: string } | undefined)?.code || "";
        if (code === "captcha_failed") {
          setLoginError("Verifikasi Google reCAPTCHA gagal atau kedaluwarsa. Silakan centang ulang.");
        } else if (code.startsWith("locked:")) {
          const mins = code.split(":")[1] || "5";
          setLoginError(
            `Terlalu banyak percobaan kata sandi salah. Akun dibekukan sementara selama ${mins} menit.`
          );
        } else if (code.startsWith("bad_creds:")) {
          const rem = code.split(":")[1] || "1";
          setLoginError(
            `Email atau kata sandi salah. Sisa ${rem} percobaan sebelum akun dibekukan.`
          );
        } else {
          setLoginError("Email atau kata sandi salah.");
        }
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

      const target = nextPath || (pathname === "/" ? "/dashboard" : pathname);
      setPassword("");
      setRecaptchaToken("");
      onClose();
      if (target !== pathname) {
        router.push(target);
      }
      router.refresh();
    } finally {
      setLoginLoading(false);
    }
  }

  async function handleRegisterSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoginError(null);
    setLoginNotice(null);

    if (password !== regConfirmPassword) {
      setLoginError("Konfirmasi kata sandi tidak cocok.");
      return;
    }
    if (!recaptchaToken) {
      setLoginError("Selesaikan verifikasi Google reCAPTCHA terlebih dahulu.");
      return;
    }

    setLoginLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: regName.trim(),
          email: email.trim(),
          password,
          recaptchaToken,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; message?: string };
      if (!res.ok || !data.ok) {
        setLoginError(data.error || "Gagal membuat akun.");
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
      setMode("login");
      setPassword("");
      setRegConfirmPassword("");
      setLoginNotice(data.message || "Akun berhasil dibuat. Silakan masuk sekarang.");
    } catch {
      setLoginError("Tidak dapat terhubung ke server.");
    } finally {
      setLoginLoading(false);
    }
  }

  async function handleRequestOtp(e: React.FormEvent) {
    e.preventDefault();
    if (resendCooldown > 0) return;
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

      setForgotStatus(
        data.message || "Kode OTP 6 digit sudah dikirim ke email kamu. Cek kotak masuk atau folder spam."
      );
      setDevOtpPreview(
        IS_DEV && data.delivery === "dev_preview" && data.devOtp ? data.devOtp : null
      );
      setOtpCode("");
      setNewPassword("");
      setConfirmPassword("");
      setResendCooldown(60);
      setForgotStep("otp");
    } catch {
      setForgotError("Tidak dapat terhubung ke server. Coba lagi sebentar.");
    } finally {
      setForgotLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setForgotError(null);
    setForgotLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: forgotEmail.trim(),
          otp: otpCode.trim(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setForgotError(data.error || "Kode OTP belum sesuai. Periksa lagi ya.");
        return;
      }
      setForgotStatus(data.message || "Kode OTP cocok. Sekarang buat kata sandi barumu.");
      setForgotStep("reset");
    } catch {
      setForgotError("Tidak dapat terhubung ke server. Coba lagi sebentar.");
    } finally {
      setForgotLoading(false);
    }
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    setForgotError(null);

    if (newPassword !== confirmPassword) {
      setForgotError("Konfirmasi kata sandi baru tidak cocok.");
      return;
    }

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
      {hasOpened && recaptchaSiteKey && (
        <Script
          src="https://www.google.com/recaptcha/api.js?render=explicit&hl=id"
          strategy="afterInteractive"
          onLoad={() => setScriptLoaded(true)}
          onError={() => setCaptchaFailed(true)}
        />
      )}

      <dialog
        ref={dialogRef}
        aria-labelledby="login-modal-title"
        onCancel={(e) => {
          e.preventDefault();
          onClose();
        }}
        onPointerDown={handleDialogPointerDown}
        onPointerUp={handleDialogPointerUp}
        className="m-auto w-[calc(100%-1.5rem)] max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-2xl border-0 bg-[#FFFFFF] p-0 text-[#1B2A28] shadow-2xl ring-1 ring-[#D1DDD9]/80 md:max-w-3xl"
      >
        <div className="grid max-h-[92dvh] overflow-y-auto md:grid-cols-12 md:overflow-hidden">
          {/* Left Panel: Clean Deep Pine with Dummy Logo Placeholder */}
          <aside className="surface-dark relative flex items-center justify-center overflow-hidden bg-[#1D5C53] px-6 py-5 text-[#FFFFFF] md:col-span-5 md:flex-col md:p-8">
            <svg
              aria-hidden="true"
              viewBox="0 0 360 520"
              fill="none"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.1]"
              preserveAspectRatio="xMidYMid slice"
            >
              <path
                d="M-30 95 C 65 45, 145 135, 235 100 C 295 76, 335 40, 395 70"
                stroke="#E6F2EF"
                strokeWidth="1.25"
              />
              <path
                d="M-30 175 C 80 125, 170 215, 265 170 C 320 145, 350 120, 395 145"
                stroke="#E6F2EF"
                strokeWidth="1.25"
              />
              <path
                d="M-40 325 C 55 275, 135 355, 230 320 C 305 292, 345 255, 395 285"
                stroke="#E6F2EF"
                strokeWidth="1.25"
              />
              <path
                d="M-30 435 C 75 395, 170 465, 275 430 C 330 411, 360 390, 395 410"
                stroke="#E6F2EF"
                strokeWidth="1.25"
              />
            </svg>

            {/* Brand Logo GeoSirkul */}
            <div className="relative z-10 flex items-center gap-3.5 md:flex-col md:gap-4 md:text-center">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white p-1.5 shadow-md md:h-28 md:w-56 md:rounded-2xl md:p-3">
                <Image
                  src="/images/geosirkul-icon.png"
                  alt="Logo GeoSirkul"
                  width={44}
                  height={44}
                  className="h-9 w-9 object-contain md:hidden"
                />
                <Image
                  src="/images/geosirkul-logo.jpg"
                  alt="Logo GeoSirkul"
                  width={208}
                  height={72}
                  className="hidden h-auto w-full object-contain md:block"
                />
              </div>
              <div className="md:space-y-0.5">
                <div className="text-base font-bold tracking-tight text-white md:hidden">
                  GeoSirkul
                </div>
                <div className="text-xs text-[#E6F2EF]/85">geosirkul.web.id</div>
              </div>
            </div>
          </aside>

          {/* Right Form Panel */}
          <div className="min-w-0 bg-[#FFFFFF] p-5 sm:p-8 md:col-span-7 md:max-h-[88dvh] md:overflow-y-auto">
            <div className="mb-5 flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-md bg-[#E6F2EF] px-2.5 py-1 text-xs font-semibold text-[#1D5C53]">
                  {mode !== "forgot" ? (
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
                <h1
                  id="login-modal-title"
                  className="mt-2.5 text-balance text-2xl font-extrabold tracking-tight text-[#1B2A28]"
                >
                  {mode === "login"
                    ? "Masuk ke Akun Anda"
                    : mode === "register"
                      ? "Daftar Akun Warga"
                      : "Atur Ulang Kata Sandi"}
                </h1>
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

            {mode !== "forgot" && (
              <div className="mb-4 grid grid-cols-2 gap-2 rounded-lg bg-[#F9FBF9] p-1 border border-[#D1DDD9]">
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setLoginError(null);
                  }}
                  className={
                    mode === "login"
                      ? "min-h-[38px] rounded-md bg-[#1D5C53] text-xs font-bold text-white"
                      : "min-h-[38px] rounded-md text-xs font-semibold text-[#4B5E5B] hover:text-[#1B2A28]"
                  }
                >
                  Masuk
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("register");
                    setLoginError(null);
                    setLoginNotice(null);
                  }}
                  className={
                    mode === "register"
                      ? "min-h-[38px] rounded-md bg-[#1D5C53] text-xs font-bold text-white"
                      : "min-h-[38px] rounded-md text-xs font-semibold text-[#4B5E5B] hover:text-[#1B2A28]"
                  }
                >
                  Daftar Akun
                </button>
              </div>
            )}

            {mode === "register" ? (
              <div>
                {loginError && (
                  <div
                    role="alert"
                    className="mb-4 flex items-start gap-2 rounded-lg border border-[#B91C1C] bg-[#FEF2F2] p-3 text-xs font-medium text-[#B91C1C]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{loginError}</span>
                  </div>
                )}

                <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                  <div>
                    <label htmlFor="modal-reg-name" className="mb-1 block text-sm font-medium text-[#1B2A28]">
                      Nama Lengkap <span className="text-[#B91C1C]">*</span>
                    </label>
                    <input
                      id="modal-reg-name"
                      type="text"
                      required
                      minLength={2}
                      maxLength={80}
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="Nama lengkap Anda"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="modal-reg-email" className="mb-1 block text-sm font-medium text-[#1B2A28]">
                      Alamat Email <span className="text-[#B91C1C]">*</span>
                    </label>
                    <input
                      id="modal-reg-email"
                      type="email"
                      required
                      maxLength={254}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nama@email.com"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="modal-reg-password" className="mb-1 block text-sm font-medium text-[#1B2A28]">
                      Kata Sandi <span className="text-[#B91C1C]">*</span>
                    </label>
                    <input
                      id="modal-reg-password"
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={8}
                      maxLength={128}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min. 8 karakter (huruf, angka, simbol)"
                      className={INPUT_CLASS}
                    />
                    <p className="mt-1 text-[11px] text-[#4B5E5B]">
                      Wajib minimal 8 karakter kombinasi huruf, angka, dan simbol (contoh: !@#$).
                    </p>
                  </div>
                  <div>
                    <label htmlFor="modal-reg-confirm" className="mb-1 block text-sm font-medium text-[#1B2A28]">
                      Ulangi Kata Sandi <span className="text-[#B91C1C]">*</span>
                    </label>
                    <input
                      id="modal-reg-confirm"
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={8}
                      maxLength={128}
                      value={regConfirmPassword}
                      onChange={(e) => setRegConfirmPassword(e.target.value)}
                      placeholder="Ketik ulang kata sandi"
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div className="flex min-h-[84px] w-full flex-col items-center justify-center rounded-lg bg-[#F9FBF9] py-2">
                    {!widgetMounted && !captchaFailed && recaptchaSiteKey && (
                      <div
                        aria-hidden="true"
                        className={`skeleton-shimmer rounded border border-[#D1DDD9] bg-[#E6F2EF]/60 ${
                          isCompactCaptcha ? "h-[144px] w-[164px]" : "h-[78px] w-[304px] max-w-full"
                        }`}
                      />
                    )}
                    <div
                      ref={captchaContainerRef}
                      className={widgetMounted ? "flex justify-center" : "sr-only"}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loginLoading}
                    aria-busy={loginLoading}
                    className="min-h-[48px] w-full rounded-lg bg-[#D97706] px-5 py-2.5 text-sm font-bold text-[#FFFFFF] transition-colors duration-150 hover:bg-[#B45309] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loginLoading ? "Mendaftarkan..." : "Daftar Sekarang"}
                  </button>
                </form>
              </div>
            ) : mode === "login" ? (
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
                      className="mb-1.5 block text-sm font-medium text-[#1B2A28]"
                    >
                      Alamat Email{" "}
                      <span aria-hidden="true" className="text-[#B91C1C]">
                        *
                      </span>
                    </label>
                    <input
                      ref={emailInputRef}
                      id="modal-login-email"
                      name="email"
                      type="email"
                      required
                      maxLength={254}
                      autoComplete="username"
                      spellCheck={false}
                      enterKeyHint="next"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nama@geosirkul.web.id"
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <label
                        htmlFor="modal-login-password"
                        className="text-sm font-medium text-[#1B2A28]"
                      >
                        Kata Sandi{" "}
                        <span aria-hidden="true" className="text-[#B91C1C]">
                          *
                        </span>
                      </label>
                      <button
                        type="button"
                        onClick={openForgotMode}
                        className="rounded px-1 py-0.5 text-xs font-semibold text-[#D97706] transition-colors duration-150 hover:text-[#B45309] hover:underline"
                      >
                        Lupa kata sandi?
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        id="modal-login-password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        required
                        minLength={6}
                        maxLength={128}
                        autoComplete="current-password"
                        enterKeyHint="done"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Masukkan kata sandi"
                        className={`${INPUT_CLASS} pr-12`}
                      />
                      <button
                        type="button"
                        aria-pressed={showPassword}
                        aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-md text-[#4B5E5B] transition-colors duration-150 hover:bg-[#E6F2EF] hover:text-[#1D5C53]"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Google reCAPTCHA v2 — single clean centered container with zero-CLS skeleton */}
                  <div className="flex min-h-[84px] w-full flex-col items-center justify-center rounded-lg bg-[#F9FBF9] py-2">
                    {!widgetMounted && !captchaFailed && recaptchaSiteKey && (
                      <div
                        aria-hidden="true"
                        className={`skeleton-shimmer rounded border border-[#D1DDD9] bg-[#E6F2EF]/60 ${
                          isCompactCaptcha ? "h-[144px] w-[164px]" : "h-[78px] w-[304px] max-w-full"
                        }`}
                      />
                    )}
                    <div
                      ref={captchaContainerRef}
                      className={widgetMounted ? "flex justify-center" : "sr-only"}
                    />
                    {!recaptchaSiteKey && (
                      <p className="text-center text-xs text-[#B91C1C]">
                        Konfigurasi Google reCAPTCHA belum aktif pada server.
                      </p>
                    )}
                    {captchaFailed && IS_DEV && (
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
                    {captchaFailed && !IS_DEV && (
                      <div className="flex flex-col items-center gap-2 py-1 text-center text-xs text-[#B91C1C]">
                        <span>Widget Google reCAPTCHA gagal dimuat. Periksa koneksi Anda.</span>
                        <button
                          type="button"
                          onClick={() => window.location.reload()}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#D1DDD9] bg-white px-3 py-1 font-semibold text-[#1D5C53] hover:bg-[#E6F2EF]"
                        >
                          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Muat Ulang</span>
                        </button>
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={loginLoading}
                    aria-busy={loginLoading}
                    className="min-h-[48px] w-full rounded-lg bg-[#D97706] px-5 py-2.5 text-sm font-bold text-[#FFFFFF] transition-colors duration-150 hover:bg-[#B45309] disabled:cursor-not-allowed disabled:opacity-60"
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
                  onClick={() => signIn("google", { callbackUrl: nextPath || "/dashboard" })}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-lg border border-[#D1DDD9] bg-[#FFFFFF] px-4 py-2.5 text-sm font-semibold text-[#1B2A28] shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] transition-colors duration-150 hover:border-[#1D5C53] hover:bg-[#F9FBF9] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <GoogleIcon />
                  <span>Masuk dengan Google</span>
                </button>
                {!googleEnabled && (
                  <p className="mt-1.5 text-center text-[11px] text-[#4B5E5B]">
                    Isi <code>GOOGLE_CLIENT_ID</code> &amp; <code>GOOGLE_CLIENT_SECRET</code> di{" "}
                    <code>.env</code> untuk mengaktifkan OAuth Google.
                  </p>
                )}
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
                    <p className="text-sm leading-relaxed text-[#4B5E5B]">
                      Lupa kata sandi? Masukkan email akunmu, nanti kami kirimkan kode OTP 6 digit
                      untuk verifikasi sebelum membuat kata sandi baru.
                    </p>

                    <div>
                      <label
                        htmlFor="modal-forgot-email"
                        className="mb-1.5 block text-sm font-medium text-[#1B2A28]"
                      >
                        Email Terdaftar{" "}
                        <span aria-hidden="true" className="text-[#B91C1C]">
                          *
                        </span>
                      </label>
                      <input
                        ref={forgotEmailRef}
                        id="modal-forgot-email"
                        name="forgotEmail"
                        type="email"
                        required
                        maxLength={254}
                        autoComplete="email"
                        spellCheck={false}
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        placeholder="contoh@gmail.com"
                        className={INPUT_CLASS}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={forgotLoading || resendCooldown > 0}
                      aria-busy={forgotLoading}
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#D97706] px-5 py-2.5 text-sm font-bold text-[#FFFFFF] transition-colors duration-150 hover:bg-[#B45309] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {forgotLoading
                          ? "Mengirim kode..."
                          : resendCooldown > 0
                            ? `Kirim ulang dalam ${resendCooldown} dtk`
                            : "Kirim Kode OTP"}
                      </span>
                    </button>
                  </form>
                ) : forgotStep === "otp" ? (
                  <form onSubmit={handleVerifyOtp} className="space-y-4">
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
                          Kode OTP Uji Lokal (SMTP belum diisi)
                        </div>
                        <div className="mt-1.5 font-mono text-2xl font-extrabold tracking-[0.25em] tabular-nums text-[#1B2A28]">
                          {devOtpPreview}
                        </div>
                      </div>
                    )}

                    <p className="text-sm leading-relaxed text-[#4B5E5B]">
                      Masukkan 6 digit kode OTP yang dikirim ke{" "}
                      <strong className="font-semibold text-[#1B2A28]">{forgotEmail}</strong>.
                    </p>

                    <div>
                      <label
                        htmlFor="modal-otp-code"
                        className="mb-1.5 block text-sm font-medium text-[#1B2A28]"
                      >
                        Kode OTP{" "}
                        <span aria-hidden="true" className="text-[#B91C1C]">
                          *
                        </span>
                      </label>
                      <input
                        ref={otpInputRef}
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
                        className={`${INPUT_CLASS} text-center font-mono text-xl tracking-[0.35em] tabular-nums`}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={forgotLoading || otpCode.length !== 6}
                      aria-busy={forgotLoading}
                      className="min-h-[48px] w-full rounded-lg bg-[#D97706] px-5 py-2.5 text-sm font-bold text-[#FFFFFF] transition-colors duration-150 hover:bg-[#B45309] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {forgotLoading ? "Memeriksa kode..." : "Lanjut Buat Sandi Baru"}
                    </button>

                    <button
                      type="button"
                      disabled={resendCooldown > 0}
                      onClick={() => {
                        setForgotStep("request");
                        setForgotError(null);
                        setForgotStatus(null);
                        setDevOtpPreview(null);
                      }}
                      className="min-h-[44px] w-full rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] px-4 py-2 text-xs font-semibold tabular-nums text-[#4B5E5B] transition-colors duration-150 hover:border-[#1D5C53] hover:text-[#1D5C53] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {resendCooldown > 0
                        ? `Kirim ulang OTP (${resendCooldown} dtk)`
                        : "Ganti email atau kirim ulang kode"}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleResetPassword} className="space-y-4">
                    <div
                      role="status"
                      className="flex items-start gap-2 rounded-lg border border-[#1D5C53] bg-[#E6F2EF] p-3 text-xs font-medium text-[#1D5C53]"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Kode OTP terverifikasi. Silakan buat kata sandi baru untuk akunmu.</span>
                    </div>

                    <div>
                      <label
                        htmlFor="modal-new-password"
                        className="mb-1.5 block text-sm font-medium text-[#1B2A28]"
                      >
                        Kata Sandi Baru{" "}
                        <span aria-hidden="true" className="text-[#B91C1C]">
                          *
                        </span>
                      </label>
                      <div className="relative">
                        <input
                          id="modal-new-password"
                          name="newPassword"
                          type={showNewPassword ? "text" : "password"}
                          required
                          minLength={8}
                          maxLength={128}
                          autoComplete="new-password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="Minimal 8 karakter"
                          className={`${INPUT_CLASS} pr-12`}
                        />
                        <button
                          type="button"
                          aria-pressed={showNewPassword}
                          aria-label={
                            showNewPassword
                              ? "Sembunyikan kata sandi baru"
                              : "Tampilkan kata sandi baru"
                          }
                          onClick={() => setShowNewPassword((v) => !v)}
                          className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-md text-[#4B5E5B] transition-colors duration-150 hover:bg-[#E6F2EF] hover:text-[#1D5C53]"
                        >
                          {showNewPassword ? (
                            <EyeOff className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="modal-confirm-password"
                        className="mb-1.5 block text-sm font-medium text-[#1B2A28]"
                      >
                        Ulangi Kata Sandi Baru{" "}
                        <span aria-hidden="true" className="text-[#B91C1C]">
                          *
                        </span>
                      </label>
                      <input
                        id="modal-confirm-password"
                        name="confirmPassword"
                        type={showNewPassword ? "text" : "password"}
                        required
                        minLength={8}
                        maxLength={128}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Ketik ulang kata sandi baru"
                        className={INPUT_CLASS}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={forgotLoading}
                      aria-busy={forgotLoading}
                      className="min-h-[48px] w-full rounded-lg bg-[#D97706] px-5 py-2.5 text-sm font-bold text-[#FFFFFF] transition-colors duration-150 hover:bg-[#B45309] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {forgotLoading ? "Menyimpan..." : "Simpan Kata Sandi Baru"}
                    </button>
                  </form>
                )}

                <div className="mt-5 border-t border-[#D1DDD9] pt-4">
                  <button
                    type="button"
                    onClick={() => backToLogin()}
                    className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#1D5C53] transition-colors duration-150 hover:underline"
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
