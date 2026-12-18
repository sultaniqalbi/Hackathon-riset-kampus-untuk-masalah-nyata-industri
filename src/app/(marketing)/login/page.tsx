import { isGoogleAuthConfigured } from "@/lib/auth";
import { LoginClient } from "@/features/auth/LoginClient";

export const dynamic = "force-dynamic";

export default function LoginPage() {
  const siteKey =
    process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || "6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI";

  return (
    <div className="px-4 py-10">
      <LoginClient googleEnabled={isGoogleAuthConfigured()} recaptchaSiteKey={siteKey} />
    </div>
  );
}
