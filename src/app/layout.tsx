import type { Metadata } from "next";
import { Host_Grotesk } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { isGoogleAuthConfigured } from "@/lib/auth";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ChatbotWidget } from "@/features/chatbot/ChatbotWidget";

const hostGrotesk = Host_Grotesk({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-host-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "https://geosirkul.web.id"
  ),
  title: {
    default: "GeoSirkul | Dashboard Geospasial Pengelolaan Sampah Bandung",
    template: "%s | GeoSirkul",
  },
  description:
    "Sistem geospasial pengelolaan sampah Kota & Kabupaten Bandung untuk Warga, Admin TPS, Pemantau KLHK/DLH, dan Super Admin.",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    shortcut: "/icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const googleEnabled = isGoogleAuthConfigured();
  const recaptchaSiteKey =
    process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY ||
    (process.env.NODE_ENV !== "production"
      ? "6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI"
      : "");

  return (
    <html lang="id" className={hostGrotesk.variable}>
      <body className="flex min-h-screen flex-col bg-[#F9FBF9] text-[#1B2A28] antialiased">
        <AuthProvider
          googleEnabled={googleEnabled}
          recaptchaSiteKey={recaptchaSiteKey}
        >
          <a href="#main-content" className="skip-link">
            Lewati ke konten utama
          </a>
          <Navbar />
          <main id="main-content" tabIndex={-1} className="flex-1">
            {children}
          </main>
          <Footer />
          <ChatbotWidget />
        </AuthProvider>
      </body>
    </html>
  );
}
