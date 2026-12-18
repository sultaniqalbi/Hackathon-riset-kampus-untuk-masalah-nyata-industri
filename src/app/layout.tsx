import type { Metadata } from "next";
import { Host_Grotesk } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/providers/AuthProvider";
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
  title: "BandungBersih GIS | Dashboard Geospasial Pengelolaan Sampah Bandung",
  description:
    "Sistem geospasial pengelolaan sampah Kota & Kabupaten Bandung untuk Warga, Admin TPS, Pemantau KLHK/DLH, dan Super Admin.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={hostGrotesk.variable}>
      <body className="flex min-h-screen flex-col bg-[#F9FBF9] text-[#1B2A28] antialiased">
        <AuthProvider>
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
