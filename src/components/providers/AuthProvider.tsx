"use client";

import { useEffect, useRef } from "react";
import type { Session } from "next-auth";
import { SessionProvider, signOut, useSession } from "next-auth/react";
import { MotionConfig } from "framer-motion";
import { LoginModalProvider } from "@/components/providers/LoginModalContext";
import { OfflineOverlay } from "@/components/status/OfflineOverlay";

const IDLE_TIMEOUT_MS = 5 * 60 * 1000;
const STORAGE_KEY = "geosirkul_last_active";

function IdleLogoutGuard() {
  const { status } = useSession();
  const loggingOutRef = useRef(false);

  useEffect(() => {
    if (status !== "authenticated") {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // ignore
      }
      loggingOutRef.current = false;
      return;
    }

    const now = Date.now();
    try {
      const prev = Number(localStorage.getItem(STORAGE_KEY) || 0);
      if (prev > 0 && now - prev > IDLE_TIMEOUT_MS) {
        loggingOutRef.current = true;
        localStorage.removeItem(STORAGE_KEY);
        void signOut({ callbackUrl: "/sesi-berakhir" });
        return;
      }
      localStorage.setItem(STORAGE_KEY, String(now));
    } catch {
      // ignore
    }

    let lastWrite = now;
    const touch = () => {
      if (loggingOutRef.current || !navigator.onLine) return;
      const t = Date.now();
      if (t - lastWrite >= 15_000) {
        lastWrite = t;
        try {
          localStorage.setItem(STORAGE_KEY, String(t));
        } catch {
          // ignore
        }
      }
    };

    const checkTimeout = () => {
      if (loggingOutRef.current) return;
      try {
        const last = Number(localStorage.getItem(STORAGE_KEY) || lastWrite);
        if (Date.now() - last > IDLE_TIMEOUT_MS) {
          loggingOutRef.current = true;
          localStorage.removeItem(STORAGE_KEY);
          void signOut({ callbackUrl: "/sesi-berakhir" });
        }
      } catch {
        // ignore
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        checkTimeout();
        touch();
      }
    };

    const events = ["pointerdown", "keydown", "mousemove", "scroll"] as const;
    events.forEach((ev) => window.addEventListener(ev, touch, { passive: true }));
    window.addEventListener("online", checkTimeout);
    document.addEventListener("visibilitychange", onVisibility);
    const interval = window.setInterval(checkTimeout, 15_000);

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, touch));
      window.removeEventListener("online", checkTimeout);
      document.removeEventListener("visibilitychange", onVisibility);
      window.clearInterval(interval);
    };
  }, [status]);

  return null;
}

export function AuthProvider({
  children,
  session,
  googleEnabled,
  recaptchaSiteKey,
}: {
  children: React.ReactNode;
  session: Session | null;
  googleEnabled: boolean;
  recaptchaSiteKey: string;
}) {
  return (
    <SessionProvider session={session}>
      <IdleLogoutGuard />
      <OfflineOverlay />
      <MotionConfig reducedMotion="never">
        <LoginModalProvider
          googleEnabled={googleEnabled}
          recaptchaSiteKey={recaptchaSiteKey}
        >
          {children}
        </LoginModalProvider>
      </MotionConfig>
    </SessionProvider>
  );
}
