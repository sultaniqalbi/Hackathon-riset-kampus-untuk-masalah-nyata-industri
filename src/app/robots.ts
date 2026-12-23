import type { MetadataRoute } from "next";

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://geosirkul.web.id";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/peta", "/faq", "/kredibilitas-data", "/privacy", "/terms"],
        disallow: [
          "/api/",
          "/dashboard",
          "/input-data",
          "/cctv",
          "/laporan",
          "/histori-truk",
          "/lapor-sampah",
          "/rekomendasi-ai",
          "/akun",
          "/lacak-truk/",
        ],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
    host: BASE_URL,
  };
}
