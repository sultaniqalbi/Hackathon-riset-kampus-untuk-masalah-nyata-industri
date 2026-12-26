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
  keywords: [
    "GeoSirkul",
    "peta TPS Bandung",
    "pengelolaan sampah Bandung",
    "DLH Kota Bandung",
    "TPS 3R Bandung",
    "lapor sampah liar Bandung",
    "daur ulang sampah Bandung",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "GeoSirkul",
    title: "GeoSirkul | Sistem Geospasial Pengelolaan Sampah Bandung Raya",
    description:
      "Pantau 157 TPS di 431 kelurahan/desa Kota & Kabupaten Bandung, laporkan sampah liar bergeotag, dan cek potensi nilai daur ulang.",
    images: [{ url: "/images/hero-gedung-sate.jpg", width: 1200, height: 630, alt: "GeoSirkul Bandung Raya" }],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any", type: "image/x-icon" },
      { url: "/images/geosirkul-icon-192.png", type: "image/png", sizes: "192x192" },
    ],
    apple: [
      { url: "/images/geosirkul-icon-192.png", type: "image/png", sizes: "192x192" },
    ],
  },
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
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
    "6LcAdE8uAAAAAGPbODJX6dZcinBAZxKqvkXqiJxa";

  const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://geosirkul.web.id";
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: "GeoSirkul",
        alternateName: ["GeoSirkul Bandung", "Sistem Informasi Geospasial Pengelolaan Sampah Bandung Raya"],
        inLanguage: "id-ID",
        publisher: { "@id": `${siteUrl}/#organization` },
      },
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: "GeoSirkul",
        url: siteUrl,
        logo: {
          "@type": "ImageObject",
          url: `${siteUrl}/images/geosirkul-icon-192.png`,
          width: 192,
          height: 192,
        },
      },
    ],
  };

  return (
    <html lang="id" className={`${hostGrotesk.variable} ${ibmPlexMono.variable}`}>
      <body className="min-h-dvh bg-[#F9FBF9] font-sans text-[#1B2A28] antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
          }}
        />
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
