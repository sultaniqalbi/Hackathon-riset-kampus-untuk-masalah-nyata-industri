import type { Metadata } from "next";
import { Host_Grotesk, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { auth, isGoogleAuthConfigured } from "@/lib/auth";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PersistentPortalFrame } from "@/components/layout/PersistentPortalFrame";
import { ChatbotWidget } from "@/features/chatbot/ChatbotWidget";

const hostGrotesk = Host_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-host-grotesk",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "https://geosirkul.web.id"
  ),
  title: {
    default: "GeoSirkul | Sistem Geospasial Pengelolaan Sampah Bandung Raya",
    template: "%s | GeoSirkul",
  },
  description:
    "Pantau TPS terdekat, atur jadwal angkut agar bebas antrean dan hemat BBM, laporkan sampah liar di sekitarmu, serta cek nilai ekonomi daur ulangnya dalam satu langkah.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();
  const googleEnabled = isGoogleAuthConfigured();
  const recaptchaSiteKey =
    process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY ||
    (process.env.NODE_ENV !== "production"
      ? "6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI"
      : "");

  return (
    <html lang="id" className={`${hostGrotesk.variable} ${ibmPlexMono.variable}`}>
      <body className="min-h-dvh bg-[#F9FBF9] font-sans text-[#1B2A28] antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-lg focus:bg-[#1D5C53] focus:px-4 focus:py-2.5 focus:text-sm focus:font-bold focus:text-white"
        >
          Lewati ke konten utama
        </a>
        <AuthProvider
          session={session}
          googleEnabled={googleEnabled}
          recaptchaSiteKey={recaptchaSiteKey}
        >
          <Navbar />
          <PersistentPortalFrame>{children}</PersistentPortalFrame>
          <Footer />
          <ChatbotWidget />
        </AuthProvider>
      </body>
    </html>
  );
}
