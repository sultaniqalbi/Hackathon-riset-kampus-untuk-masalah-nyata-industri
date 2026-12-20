"use client";

import { SessionProvider } from "next-auth/react";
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
      <LoginModalProvider
        googleEnabled={googleEnabled}
        recaptchaSiteKey={recaptchaSiteKey}
      >
        {children}
      </LoginModalProvider>
    </SessionProvider>
  );
}
