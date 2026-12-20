"use client";

import {
  createContext,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { LoginModal } from "@/features/auth/LoginModal";

interface LoginModalContextValue {
  isOpen: boolean;
  openLogin: () => void;
  closeLogin: () => void;
}

const LoginModalContext = createContext<LoginModalContextValue | null>(null);

function LoginQueryTrigger({ onOpen }: { onOpen: () => void }) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (searchParams.get("login") === "1") {
      onOpen();
      const params = new URLSearchParams(searchParams.toString());
      params.delete("login");
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    }
  }, [searchParams, pathname, router, onOpen]);

  return null;
}

export function LoginModalProvider({
  children,
  googleEnabled,
  recaptchaSiteKey,
}: {
  children: React.ReactNode;
  googleEnabled: boolean;
  recaptchaSiteKey: string;
}) {
  const [isOpen, setIsOpen] = useState(false);

  const openLogin = useCallback(() => setIsOpen(true), []);
  const closeLogin = useCallback(() => setIsOpen(false), []);

  const value = useMemo(
    () => ({ isOpen, openLogin, closeLogin }),
    [isOpen, openLogin, closeLogin]
  );

  return (
    <LoginModalContext.Provider value={value}>
      <Suspense fallback={null}>
        <LoginQueryTrigger onOpen={openLogin} />
      </Suspense>
      {children}
      <LoginModal
        isOpen={isOpen}
        onClose={closeLogin}
        googleEnabled={googleEnabled}
        recaptchaSiteKey={recaptchaSiteKey}
      />
    </LoginModalContext.Provider>
  );
}

export function useLoginModal(): LoginModalContextValue {
  const ctx = useContext(LoginModalContext);
  if (!ctx) {
    throw new Error("useLoginModal must be used inside LoginModalProvider");
  }
  return ctx;
}
