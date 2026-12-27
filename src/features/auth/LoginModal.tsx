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
  Lock,
  Mail,
  RefreshCw,
  User,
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
  initialError?: string | null;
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
  "min-h-[42px] w-full rounded-xl border border-[#D1DDD9] bg-[#F9FBF9] px-3 py-2 text-sm text-[#1B2A28] placeholder:text-[#4B5E5B]/60 transition-colors duration-150 hover:border-[#9EB5AE] focus:border-[#1D5C53] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D5C53]/15";

const INPUT_ERROR_CLASS =
  "min-h-[42px] w-full rounded-xl border border-[#B91C1C] bg-[#FEF2F2]/60 px-3 py-2 text-sm text-[#1B2A28] placeholder:text-[#4B5E5B]/60 transition-colors duration-150 focus:border-[#B91C1C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B91C1C]/20";

function formatAuthErrorCode(code: string): string {
  if (code === "captcha_failed") {
    return "Verifikasi Google reCAPTCHA gagal atau kedaluwarsa. Silakan centang ulang.";
  }
  if (code === "invalid_format") {
    return "Format email atau kata sandi tidak valid (sandi minimal 6 karakter).";
  }
  if (code.startsWith("locked:")) {
    const mins = code.split(":")[1] || "5";
    return `Terlalu banyak percobaan kata sandi salah. Akun dibekukan sementara selama ${mins} menit.`;
  }
  if (code.startsWith("bad_creds:")) {
    const rem = code.split(":")[1] || "1";
    return `Email atau kata sandi salah. Periksa kembali lalu coba lagi. Sisa ${rem} percobaan sebelum akun dibekukan.`;
  }
  return "Email atau kata sandi salah. Periksa kembali lalu coba lagi.";
}

function extractAuthFailure(
  res: { error?: string | null; code?: string | null; url?: string | null; ok?: boolean } | undefined
): { failed: boolean; code: string } {
  if (!res) return { failed: true, code: "" };
  if (res.error) return { failed: true, code: res.code || res.error };
  if (res.code) return { failed: true, code: res.code };
  if (res.ok === false) return { failed: true, code: "" };
  if (res.url) {
    const normalized = res.url.replace(/\?([^#]*)\?/, "?$1&");
    try {
      const parsed = new URL(
        normalized,
        typeof window !== "undefined" ? window.location.origin : "https://geosirkul.web.id"
      );
      const err = parsed.searchParams.get("error");
      const code = parsed.searchParams.get("code");
      if (err || code) {
        return { failed: true, code: code || err || "" };
      }
    } catch {
      // ignore
    }
  }
  return { failed: false, code: "" };
}

export function LoginModal({
  isOpen,
  onClose,
  nextPath,
  googleEnabled,
  recaptchaSiteKey,
  initialError = null,
}: LoginModalProps) {
  const router = useRouter();
  const pathname = usePathname();
  const prefersReduced = useReducedMotion();
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const emailInputRef = useRef<HTMLInputElement | null>(null);
  const forgotEmailRef = useRef<HTMLInputElement | null>(null);
  const otpInputRef = useRef<HTMLInputElement | null>(null);
  const captchaContainerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<number | null>(null);
  const pressedOutsideRef = useRef(false);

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
  const [errorFields, setErrorFields] = useState<{
    email?: boolean;
    password?: boolean;
    regName?: boolean;
    regConfirmPassword?: boolean;
    forgotEmail?: boolean;
    otpCode?: boolean;
    newPassword?: boolean;
    confirmPassword?: boolean;
  }>({});
  const [popupToast, setPopupToast] = useState<{ id: number; message: string } | null>(null);

  function showErrorPopup(message: string) {
    setPopupToast({ id: Date.now(), message });
  }

  function clearFieldError(field: keyof typeof errorFields) {
    setErrorFields((prev) => (prev[field] ? { ...prev, [field]: false } : prev));
  }

  // Auto-dismiss floating error popup after 6s (inline banner + red borders remain until user edits)
  useEffect(() => {
    if (!popupToast) return;
    const t = window.setTimeout(() => setPopupToast(null), 6000);
    return () => window.clearTimeout(t);
  }, [popupToast]);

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

  // Sync overlay modal lifecycle, Escape key, & body scroll lock (uses fixed z-[1000] instead of <dialog>.showModal() #top-layer so Google reCAPTCHA v2 puzzle popup in document.body renders in front)
  useEffect(() => {
    if (isOpen) {
      const compact = typeof window !== "undefined" && window.innerWidth < 420;
      setIsCompactCaptcha(compact);
      if (typeof window !== "undefined" && window.grecaptcha) {
        setScriptLoaded(true);
      }
      if (initialError) {
        const msg = formatAuthErrorCode(initialError);
        setLoginError(msg);
        setErrorFields({ email: true, password: true });
        setPopupToast({ id: Date.now(), message: msg });
      }
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      const onKeyDown = (ev: KeyboardEvent) => {
        if (ev.key === "Escape") {
          ev.preventDefault();
          onClose();
        }
      };
      window.addEventListener("keydown", onKeyDown);
      requestAnimationFrame(() => {
        emailInputRef.current?.focus();
      });
      return () => {
        document.body.style.overflow = prevOverflow;
        window.removeEventListener("keydown", onKeyDown);
      };
    }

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
    setErrorFields({});
    setPopupToast(null);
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
  }, [isOpen, onClose, initialError]);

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

  // Render Google reCAPTCHA v2 Checkbox ("Saya bukan robot" + puzzle gambar)
  useEffect(() => {
    if (!isOpen || mode === "forgot" || !recaptchaSiteKey) return;
    const container = captchaContainerRef.current;
    if (!container) return;

    if (widgetIdRef.current !== null && window.grecaptcha) {
      try {
        window.grecaptcha.reset(widgetIdRef.current);
        setRecaptchaToken("");
      } catch {
        // ignore
      }
      return;
    }

    let cancelled = false;
    let pollId: number | null = null;

    const tryRender = () => {
      const grecaptcha = typeof window !== "undefined" ? window.grecaptcha : undefined;
      if (!grecaptcha || !captchaContainerRef.current || widgetIdRef.current !== null) return false;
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
        return true;
      } catch {
        setCaptchaFailed(true);
        return true;
      }
    };

    if (!tryRender()) {
      pollId = window.setInterval(() => {
        if (tryRender() && pollId !== null) {
          window.clearInterval(pollId);
          pollId = null;
        }
      }, 120);
    }

    return () => {
      cancelled = true;
      if (pollId !== null) window.clearInterval(pollId);
    };
  }, [isOpen, mode, scriptLoaded, recaptchaSiteKey, isCompactCaptcha]);

  function isRecaptchaChallengeVisible(): boolean {
    if (typeof document === "undefined") return false;
    const frames = document.querySelectorAll<HTMLIFrameElement>(
      'iframe[src*="recaptcha"][src*="bframe"]'
    );
    for (const frame of frames) {
      const bubble = frame.parentElement?.parentElement;
      if (bubble) {
        const style = window.getComputedStyle(bubble);
        if (style.visibility === "visible" && style.opacity !== "0" && style.display !== "none") {
          return true;
        }
      }
    }
    return false;
  }

  function handleBackdropPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    pressedOutsideRef.current =
      e.target === backdropRef.current && !isRecaptchaChallengeVisible();
  }

  function handleBackdropPointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (
      pressedOutsideRef.current &&
      e.target === backdropRef.current &&
      !isRecaptchaChallengeVisible()
    ) {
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
    setErrorFields({});
    setPopupToast(null);
  }

  function backToLogin(prefillEmail?: string, successNotice?: string) {
    setMode("login");
    setLoginError(null);
    setErrorFields({});
    setPopupToast(null);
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
    setErrorFields({});

    if (!recaptchaToken) {
      const msg = "Centang verifikasi 'Saya bukan robot' terlebih dahulu.";
      setLoginError(msg);
      showErrorPopup(msg);
      return;
    }

    setLoginLoading(true);
    try {
      const res = await signIn("credentials", {
        email: email.trim(),
        password,
        recaptchaToken,
        redirect: false,
        callbackUrl: pathname || "/",
      });

      const failure = extractAuthFailure(
        res as { error?: string | null; code?: string | null; url?: string | null; ok?: boolean } | undefined
      );
      if (failure.failed) {
        const code = failure.code;
        const msg = formatAuthErrorCode(code);
        setLoginError(msg);
        showErrorPopup(msg);
        if (code !== "captcha_failed") {
          setErrorFields({ email: true, password: true });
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
      setErrorFields({});
      setPopupToast(null);
      onClose();
      if (target !== pathname) {
        router.push(target);
      }
      router.refresh();
    } catch {
      const msg = "Gagal memverifikasi login. Periksa koneksi Anda lalu coba lagi.";
      setLoginError(msg);
      showErrorPopup(msg);
      if (widgetIdRef.current !== null && window.grecaptcha) {
        try {
          window.grecaptcha.reset(widgetIdRef.current);
        } catch {
          // ignore
        }
        setRecaptchaToken("");
      }
    } finally {
      setLoginLoading(false);
    }
  }

  async function handleRegisterSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoginError(null);
    setLoginNotice(null);
    setErrorFields({});

    if (password !== regConfirmPassword) {
      const msg = "Konfirmasi kata sandi tidak cocok.";
      setLoginError(msg);
      setErrorFields({ password: true, regConfirmPassword: true });
      showErrorPopup(msg);
      return;
    }
    if (!recaptchaToken) {
      const msg = "Centang verifikasi 'Saya bukan robot' terlebih dahulu.";
      setLoginError(msg);
      showErrorPopup(msg);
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
        const msg = data.error || "Gagal membuat akun.";
        setLoginError(msg);
        showErrorPopup(msg);
        if (/email/i.test(msg)) setErrorFields({ email: true });
        else if (/sandi/i.test(msg)) setErrorFields({ password: true, regConfirmPassword: true });
        else if (/nama/i.test(msg)) setErrorFields({ regName: true });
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
      setErrorFields({});
      setPopupToast(null);
      setLoginNotice(data.message || "Akun berhasil dibuat. Silakan masuk sekarang.");
    } catch {
      const msg = "Tidak dapat terhubung ke server.";
      setLoginError(msg);
      showErrorPopup(msg);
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
    setErrorFields({});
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
        const msg = data.error || "Gagal mengirim kode OTP.";
        setForgotError(msg);
        setErrorFields({ forgotEmail: true });
        showErrorPopup(msg);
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
      setErrorFields({});
      setPopupToast(null);
      setResendCooldown(60);
      setForgotStep("otp");
    } catch {
      const msg = "Tidak dapat terhubung ke server. Coba lagi sebentar.";
      setForgotError(msg);
      showErrorPopup(msg);
    } finally {
      setForgotLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setForgotError(null);
    setErrorFields({});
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
        const msg = data.error || "Kode OTP belum sesuai. Periksa lagi ya.";
        setForgotError(msg);
        setErrorFields({ otpCode: true });
        showErrorPopup(msg);
        return;
      }
      setForgotStatus(data.message || "Kode OTP cocok. Sekarang buat kata sandi barumu.");
      setErrorFields({});
      setPopupToast(null);
      setForgotStep("reset");
    } catch {
      const msg = "Tidak dapat terhubung ke server. Coba lagi sebentar.";
      setForgotError(msg);
      showErrorPopup(msg);
    } finally {
      setForgotLoading(false);
    }
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    setForgotError(null);
    setErrorFields({});

    if (newPassword !== confirmPassword) {
      const msg = "Konfirmasi kata sandi baru tidak cocok.";
      setForgotError(msg);
      setErrorFields({ newPassword: true, confirmPassword: true });
      showErrorPopup(msg);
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
        const msg = data.error || "Gagal memperbarui kata sandi.";
        setForgotError(msg);
        setErrorFields({ newPassword: true, confirmPassword: true });
        showErrorPopup(msg);
        return;
      }

      backToLogin(
        forgotEmail.trim(),
        data.message || "Kata sandi berhasil diperbarui. Silakan masuk dengan kata sandi baru Anda."
      );
    } catch {
      const msg = "Tidak dapat terhubung ke server. Coba lagi sesaat lagi.";
      setForgotError(msg);
      showErrorPopup(msg);
    } finally {
      setForgotLoading(false);
    }
  }

  return (
    <>
      {isOpen && recaptchaSiteKey && (
        <Script
          src="https://www.google.com/recaptcha/api.js?render=explicit&hl=id"
          strategy="afterInteractive"
          onLoad={() => setScriptLoaded(true)}
          onError={() => setCaptchaFailed(true)}
        />
      )}

      {isOpen && (
        <div
          ref={backdropRef}
          onPointerDown={handleBackdropPointerDown}
          onPointerUp={handleBackdropPointerUp}
          className="fixed inset-0 z-[1000] flex items-center justify-center bg-[#1B2A28]/55 p-2.5 backdrop-blur-[2px]"
        >
          <AnimatePresence>
            {popupToast && (
              <motion.div
                key={popupToast.id}
                role="alert"
                aria-live="assertive"
                initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -16, scale: 0.96 }}
                animate={
                  prefersReduced
                    ? { opacity: 1 }
                    : { opacity: 1, y: 0, scale: 1, x: [0, -6, 6, -4, 4, 0] }
                }
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -12, scale: 0.96 }}
                transition={{ duration: 0.28 }}
                className="fixed top-5 left-1/2 z-[1100] flex w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 items-start gap-2.5 rounded-xl border border-[#B91C1C] bg-[#FEF2F2] px-4 py-3 text-xs font-semibold text-[#991B1B] shadow-xl sm:text-sm"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#B91C1C]" aria-hidden="true" />
                <span className="flex-1 leading-snug">{popupToast.message}</span>
                <button
                  type="button"
                  onClick={() => setPopupToast(null)}
                  aria-label="Tutup notifikasi error"
                  className="shrink-0 rounded-md p-0.5 text-[#B91C1C] transition-colors hover:bg-[#FEE2E2]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="login-modal-title"
            className="w-full max-w-[calc(100vw-1.25rem)] overflow-hidden rounded-xl border border-[#D1DDD9] bg-white p-0 text-[#1B2A28] shadow-xl md:max-w-4xl"
          >
            <div className="grid max-h-[94dvh] overflow-y-auto md:grid-cols-12">
          {/* Left Panel: Deep Pine + Custom 3D GeoSirkul Illustration */}
          <aside className="surface-dark relative hidden flex-col items-center justify-between overflow-hidden bg-[#133B35] p-6 text-center text-[#FFFFFF] md:col-span-5 md:flex">
            <p className="relative z-10 text-balance text-base font-semibold leading-snug text-[#E6F2EF]">
              Pantau TPS, lapor sampah, dan kelola daur ulang{" "}
              <span className="font-bold text-[#FBBF24]">Bandung Raya</span> secara real-time.
            </p>
            <div className="relative z-10 my-auto w-full max-w-[260px]">
              <Image
                src="/images/login-illustration.jpg"
                alt="Ilustrasi pengelolaan sampah geospasial GeoSirkul"
                width={520}
                height={520}
                className="h-auto w-full rounded-2xl object-contain"
              />
            </div>
            <p className="relative z-10 text-[11px] text-[#E6F2EF]/75">
              Portal Terintegrasi · Kota &amp; Kab. Bandung
            </p>
          </aside>

          {/* Right Form Panel: Centered Brand, Clean Icon Inputs */}
          <div className="relative min-w-0 bg-[#FFFFFF] p-5 sm:p-6 md:col-span-7 md:max-h-[94dvh] md:overflow-y-auto">
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup popup masuk"
              className="btn-tactile absolute top-4 right-4 flex h-11 w-11 items-center justify-center rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] text-[#4B5E5B] hover:border-[#1D5C53] hover:bg-[#E6F2EF] hover:text-[#1D5C53]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="mb-4 flex flex-col items-center px-10 text-center">
              <Image
                src="/images/geosirkul-logo.jpg"
                alt="Logo GeoSirkul"
                width={150}
                height={52}
                className="h-8 w-auto object-contain"
              />
              <h1
                id="login-modal-title"
                className="mt-2.5 text-balance text-xl font-extrabold tracking-tight text-[#1B2A28]"
              >
                {mode === "login"
                  ? "Hai, selamat datang kembali"
                  : mode === "register"
                    ? "Buat Akun Warga"
                    : "Atur Ulang Kata Sandi"}
              </h1>
              {mode !== "forgot" && (
                <p className="mt-1 text-xs text-[#4B5E5B]">
                  {mode === "login" ? (
                    <>
                      Belum punya akun?{" "}
                      <button
                        type="button"
                        onClick={() => {
                          setMode("register");
                          setLoginError(null);
                          setLoginNotice(null);
                        }}
                        className="font-bold text-[#B45309] hover:underline"
                      >
                        Daftar gratis
                      </button>
                    </>
                  ) : (
                    <>
                      Sudah punya akun?{" "}
                      <button
                        type="button"
                        onClick={() => {
                          setMode("login");
                          setLoginError(null);
                        }}
                        className="font-bold text-[#1D5C53] hover:underline"
                      >
                        Masuk sekarang
                      </button>
                    </>
                  )}
                </p>
              )}
            </div>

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

                <form id="modal-register-form" onSubmit={handleRegisterSubmit} className="space-y-2.5">
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="modal-reg-name" className="mb-1 block text-xs font-semibold text-[#1B2A28]">
                        Nama Lengkap <span className="text-[#B91C1C]">*</span>
                      </label>
                      <div className="relative">
                        <User className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#4B5E5B]" aria-hidden="true" />
                        <input
                          id="modal-reg-name"
                          type="text"
                          required
                          minLength={2}
                          maxLength={80}
                          value={regName}
                          onChange={(e) => {
                            setRegName(e.target.value);
                            clearFieldError("regName");
                          }}
                          placeholder="Nama lengkap"
                          className={`${errorFields.regName ? INPUT_ERROR_CLASS : INPUT_CLASS} pl-9`}
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="modal-reg-email" className="mb-1 block text-xs font-semibold text-[#1B2A28]">
                        Alamat Email <span className="text-[#B91C1C]">*</span>
                      </label>
                      <div className="relative">
                        <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#4B5E5B]" aria-hidden="true" />
                        <input
                          id="modal-reg-email"
                          type="email"
                          required
                          maxLength={254}
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            clearFieldError("email");
                          }}
                          placeholder="nama@email.com"
                          className={`${errorFields.email ? INPUT_ERROR_CLASS : INPUT_CLASS} pl-9`}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="modal-reg-password" className="mb-1 block text-xs font-semibold text-[#1B2A28]">
                        Kata Sandi <span className="text-[#B91C1C]">*</span>
                      </label>
                      <input
                        id="modal-reg-password"
                        type={showPassword ? "text" : "password"}
                        required
                        minLength={8}
                        maxLength={128}
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          clearFieldError("password");
                        }}
                        placeholder="Min. 8 karakter"
                        className={errorFields.password ? INPUT_ERROR_CLASS : INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label htmlFor="modal-reg-confirm" className="mb-1 block text-xs font-semibold text-[#1B2A28]">
                        Ulangi Kata Sandi <span className="text-[#B91C1C]">*</span>
                      </label>
                      <input
                        id="modal-reg-confirm"
                        type={showPassword ? "text" : "password"}
                        required
                        minLength={8}
                        maxLength={128}
                        value={regConfirmPassword}
                        onChange={(e) => {
                          setRegConfirmPassword(e.target.value);
                          clearFieldError("regConfirmPassword");
                        }}
                        placeholder="Ketik ulang sandi"
                        className={errorFields.regConfirmPassword ? INPUT_ERROR_CLASS : INPUT_CLASS}
                      />
                    </div>
                  </div>
                  <p className="text-[11px] text-[#4B5E5B]">
                    Wajib min. 8 karakter kombinasi huruf, angka, dan simbol (misal: !@#$).
                  </p>
                </form>
              </div>
            ) : mode === "login" ? (
              <div>
                {loginNotice && (
                  <div
                    role="status"
                    className="mb-3 flex items-start gap-2 rounded-lg border border-[#1D5C53] bg-[#E6F2EF] p-2.5 text-xs font-medium text-[#1D5C53]"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{loginNotice}</span>
                  </div>
                )}

                {loginError && (
                  <div
                    role="alert"
                    className="mb-3 flex items-start gap-2 rounded-lg border border-[#B91C1C] bg-[#FEF2F2] p-2.5 text-xs font-medium text-[#B91C1C]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{loginError}</span>
                  </div>
                )}

                <form id="modal-login-form" onSubmit={handleLoginSubmit} className="space-y-2.5">
                  <div>
                    <label
                      htmlFor="modal-login-email"
                      className="mb-1 block text-xs font-semibold text-[#1B2A28]"
                    >
                      Alamat Email{" "}
                      <span aria-hidden="true" className="text-[#B91C1C]">
                        *
                      </span>
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#4B5E5B]" aria-hidden="true" />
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
                        aria-invalid={Boolean(errorFields.email)}
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          clearFieldError("email");
                        }}
                        placeholder="nama@geosirkul.web.id"
                        className={`${errorFields.email ? INPUT_ERROR_CLASS : INPUT_CLASS} pl-9`}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <label
                        htmlFor="modal-login-password"
                        className="text-xs font-semibold text-[#1B2A28]"
                      >
                        Kata Sandi{" "}
                        <span aria-hidden="true" className="text-[#B91C1C]">
                          *
                        </span>
                      </label>
                      <button
                        type="button"
                        onClick={openForgotMode}
                        className="rounded px-1 py-0.5 text-xs font-semibold text-[#B45309] transition-colors duration-150 hover:text-[#B45309] hover:underline"
                      >
                        Lupa kata sandi?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#4B5E5B]" aria-hidden="true" />
                      <input
                        id="modal-login-password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        required
                        minLength={6}
                        maxLength={128}
                        autoComplete="current-password"
                        enterKeyHint="done"
                        aria-invalid={Boolean(errorFields.password)}
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          clearFieldError("password");
                        }}
                        placeholder="Masukkan kata sandi"
                        className={`${errorFields.password ? INPUT_ERROR_CLASS : INPUT_CLASS} pl-9 pr-11`}
                      />
                      <button
                        type="button"
                        aria-pressed={showPassword}
                        aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-[#4B5E5B] transition-colors duration-150 hover:bg-[#E6F2EF] hover:text-[#1D5C53]"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            ) : null}

            {/* Shared reCAPTCHA v2 Checkbox + Action Buttons for Login & Register */}
            {mode !== "forgot" && (
              <div className="mt-2.5 space-y-2.5">
                <div className="relative flex min-h-[78px] w-full flex-col items-center justify-center overflow-x-auto rounded-lg bg-[#F9FBF9] py-1">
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
                    className={widgetMounted ? "flex justify-center" : "flex h-0 overflow-hidden justify-center"}
                  />
                  {captchaFailed && (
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

                {mode === "register" ? (
                  <button
                    type="submit"
                    form="modal-register-form"
                    disabled={loginLoading}
                    aria-busy={loginLoading}
                    className="btn-tactile min-h-[44px] w-full rounded-full bg-[#D97706] px-5 py-2 text-sm font-bold text-[#FFFFFF] shadow-sm hover:bg-[#B45309] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loginLoading ? "Mendaftarkan..." : "Daftar Sekarang"}
                  </button>
                ) : (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <button
                      type="submit"
                      form="modal-login-form"
                      disabled={loginLoading}
                      aria-busy={loginLoading}
                      className="btn-tactile min-h-[44px] w-full rounded-full bg-[#D97706] px-4 py-2 text-sm font-bold text-[#FFFFFF] shadow-sm hover:bg-[#B45309] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {loginLoading ? "Memverifikasi..." : "Masuk"}
                    </button>

                    <button
                      type="button"
                      disabled={!googleEnabled}
                      onClick={() => signIn("google", { callbackUrl: nextPath || "/dashboard" })}
                      className="btn-tactile flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#D1DDD9] bg-[#FFFFFF] px-3 py-2 text-sm font-semibold text-[#1B2A28] hover:border-[#1D5C53] hover:bg-[#F9FBF9] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <GoogleIcon />
                      <span>Masuk Google</span>
                    </button>
                  </div>
                )}

                <p className="border-t border-[#D1DDD9] pt-2 text-center text-[11px] text-[#4B5E5B]">
                  Dengan masuk, Anda menyetujui{" "}
                  <a href="/terms" className="font-semibold text-[#1D5C53] underline">
                    Ketentuan
                  </a>{" "}
                  &amp;{" "}
                  <a href="/privacy" className="font-semibold text-[#1D5C53] underline">
                    Privasi Data
                  </a>{" "}
                  GeoSirkul.
                </p>
              </div>
            )}

            {mode === "forgot" && (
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
                        aria-invalid={Boolean(errorFields.forgotEmail)}
                        value={forgotEmail}
                        onChange={(e) => {
                          setForgotEmail(e.target.value);
                          clearFieldError("forgotEmail");
                        }}
                        placeholder="contoh@gmail.com"
                        className={errorFields.forgotEmail ? INPUT_ERROR_CLASS : INPUT_CLASS}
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
                        aria-invalid={Boolean(errorFields.otpCode)}
                        value={otpCode}
                        onChange={(e) => {
                          setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6));
                          clearFieldError("otpCode");
                        }}
                        placeholder="000000"
                        className={`${errorFields.otpCode ? INPUT_ERROR_CLASS : INPUT_CLASS} text-center font-mono text-xl tracking-[0.35em] tabular-nums`}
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
                          aria-invalid={Boolean(errorFields.newPassword)}
                          value={newPassword}
                          onChange={(e) => {
                            setNewPassword(e.target.value);
                            clearFieldError("newPassword");
                          }}
                          placeholder="Minimal 8 karakter"
                          className={`${errorFields.newPassword ? INPUT_ERROR_CLASS : INPUT_CLASS} pr-12`}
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
                        aria-invalid={Boolean(errorFields.confirmPassword)}
                        value={confirmPassword}
                        onChange={(e) => {
                          setConfirmPassword(e.target.value);
                          clearFieldError("confirmPassword");
                        }}
                        placeholder="Ketik ulang kata sandi baru"
                        className={errorFields.confirmPassword ? INPUT_ERROR_CLASS : INPUT_CLASS}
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
          </div>
        </div>
      )}
    </>
  );
}
