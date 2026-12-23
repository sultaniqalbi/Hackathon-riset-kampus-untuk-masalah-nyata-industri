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
import { sanitizeNextPath } from "@/lib/constants";

interface LoginModalContextValue {
  isOpen: boolean;
  openLogin: (nextPath?: string) => void;
  closeLogin: () => void;
}

const LoginModalContext = createContext<LoginModalContextValue | null>(null);

function LoginQueryTrigger({ onOpen }: { onOpen: (nextPath?: string) => void }) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (searchParams.get("login") === "1") {
      const safeNext = sanitizeNextPath(searchParams.get("next"));
      onOpen(safeNext ?? undefined);
      const params = new URLSearchParams(searchParams.toString());
      params.delete("login");
      params.delete("next");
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
  const [nextPath, setNextPath] = useState<string | null>(null);

  const openLogin = useCallback((targetPath?: string) => {
    setNextPath(sanitizeNextPath(targetPath) ?? null);
    setIsOpen(true);
  }, []);

  const closeLogin = useCallback(() => {
    setIsOpen(false);
    setNextPath(null);
  }, []);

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
        nextPath={nextPath}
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
