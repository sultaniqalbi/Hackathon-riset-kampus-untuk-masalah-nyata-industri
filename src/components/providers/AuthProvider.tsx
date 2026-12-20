"use client";

import { SessionProvider } from "next-auth/react";
import { MotionConfig } from "framer-motion";
import { LoginModalProvider } from "@/components/providers/LoginModalContext";

export function AuthProvider({
  children,
  googleEnabled,
  recaptchaSiteKey,
}: {
  children: React.ReactNode;
  googleEnabled: boolean;
  recaptchaSiteKey: string;
}) {
  return (
    <SessionProvider>
      <MotionConfig reducedMotion="user">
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
