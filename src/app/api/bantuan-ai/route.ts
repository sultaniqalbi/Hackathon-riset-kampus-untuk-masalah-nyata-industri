import { NextResponse } from "next/server";
import { z } from "zod";
import { runTextLlm } from "@/lib/llm-client";
import { assertSafeText, checkRateLimit, getClientIp } from "@/lib/sanitize";

export const dynamic = "force-dynamic";

const inputSchema = z.object({
  message: z.string().trim().min(2).max(500),
});

const OUT_OF_TOPIC_REPLY =
  "Mohon maaf, pertanyaan tersebut di luar topik layanan GeoSirkul. Saya hanya dapat membantu seputar pengelolaan sampah, daur ulang, TPS/TPA Bandung Raya, pelaporan sampah liar, serta penggunaan akun & fitur GeoSirkul.";

const BLOCKED_OFF_TOPIC_RE =
  /\b(coding|koding|javascript|python|html|css|sql|react|nextjs|php|java|algoritma|matematika|fisika|kimia|sejarah|resep|masak|nasi goreng|crypto|bitcoin|saham|forex|judi|slot|pacar|cinta|puisi|cerpen|novel|film|anime|game|bola|skor|politik|presiden|partai|pr sekolah|tugas kuliah)\b/i;

const DOMAIN_ALLOW_RE =
  /\b(geosirkul|sampah|limbah|daur|ulang|organik|anorganik|plastik|pet|ldpe|hdpe|kertas|kardus|logam|kaleng|kaca|residu|tps|tpa|sarimukti|dlh|klhk|bandung|peta|map|lapor|pelaporan|truk|armada|kompos|bank sampah|magot|maggot|eco|bakar|dibakar|bau|menumpuk|tumpukan|akun|login|masuk|daftar|sandi|password|otp|reset|qr|pdf|ekspor|warga|admin|petugas|perizinan|izin|halo|hai|pagi|siang|sore|malam|bantu|tolong|apa itu|bagaimana|cara)\b/i;

const SYSTEM_PROMPT = `Kamu adalah Asisten Bantuan Resmi GeoSirkul (Sistem Informasi Geospasial Pengelolaan Sampah Kota & Kabupaten Bandung).

ATURAN KETAT:
1. Kamu HANYA boleh menjawab pertanyaan yang berkaitan dengan:
   - Platform GeoSirkul (cara pakai peta TPS, pelaporan sampah liar, AI rekomendasi daur ulang, ekspor PDF, login, lupa sandi, peran Warga/TPS/TPA/Pemerintah).
   - Pengelolaan sampah, pemilahan, daur ulang, kompos, limbah B3 rumah tangga, bahaya membakar sampah, TPS/TPA Sarimukti, serta layanan DLH Bandung & KLHK.
2. Jika pertanyaan pengguna berada DI LUAR topik tersebut (misalnya pemrograman, PR sekolah, resep masakan, politik, hiburan, curhat, kripto, atau topik umum lain), WAJIB TOLAK dengan sopan dan singkat menggunakan kalimat:
   "${OUT_OF_TOPIC_REPLY}"
3. Jawab dalam Bahasa Indonesia yang jelas, ramah, akurat, dan ringkas (maksimal 4 kalimat). Jangan mengarang data teknis atau nomor telepon palsu (nomor kontak resmi hanya 08xx-xxxx-xxxx).`;

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`bantuan-ai:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Terlalu banyak permintaan. Coba lagi dalam ${rl.retryAfterSec} detik.` },
      { status: 429 }
    );
  }

  const rawBody = await req.json().catch(() => null);
  const parsed = inputSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Pesan harus antara 2 hingga 500 karakter." },
      { status: 400 }
    );
  }

  const message = parsed.data.message;
  const safeErr = assertSafeText(message, "pesan");
  if (safeErr) {
    return NextResponse.json({ error: safeErr }, { status: 400 });
  }

  // Layer 1: Pre-filter before spending LLM quota
  if (BLOCKED_OFF_TOPIC_RE.test(message) || !DOMAIN_ALLOW_RE.test(message)) {
    return NextResponse.json({
      reply: OUT_OF_TOPIC_REPLY,
      rejected: true,
      source: "prefilter",
    });
  }

  // Layer 2: Strict System Prompt via hosted/configured LLM
  const llm = await runTextLlm({
    systemPrompt: SYSTEM_PROMPT,
    userPrompt: message,
    maxTokens: 450,
  });

  if (!llm) {
    return NextResponse.json({ fallback: true }, { status: 503 });
  }

  return NextResponse.json({
    reply: llm.text,
    rejected: llm.text.includes("di luar topik") || llm.text.includes("di luar cakupan"),
    provider: llm.provider,
    model: llm.model,
  });
}
