import { Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { runVisionLlm } from "@/lib/llm-client";
import { checkRateLimit, getClientIp } from "@/lib/sanitize";
import { detectImageSignature } from "@/lib/storage";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

const ALLOWED_WASTE_CATEGORIES = [
  "Organik",
  "Botol PET",
  "Kresek LDPE",
  "Kertas",
  "Kardus",
  "Logam",
  "Kaca",
  "Residu",
] as const;

const ALLOWED_SET = new Set<string>(ALLOWED_WASTE_CATEGORIES);

const inputSchema = z.object({
  imageDataUrl: z
    .string()
    .min(64)
    .max(2_200_000)
    .regex(/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i, "Format gambar tidak valid"),
});

const VISION_SYSTEM_PROMPT = `Kamu adalah sistem Computer Vision klasifikasi sampah untuk GeoSirkul.
Analisis gambar yang diberikan dan identifikasi jenis sampah yang terlihat.

PILIH HANYA DARI 8 KATEGORI RESMI BERIKUT (ejaan harus sama persis):
- "Organik" (sisa makanan, buah, sayur, daun, ranting, ampas)
- "Botol PET" (botol air mineral/minuman plastik bening atau berwarna)
- "Kresek LDPE" (kantong plastik, plastik kemasan lentur, sachet, bungkus plastik)
- "Kertas" (kertas HVS, koran, buku, majalah, tisu kering, brosur)
- "Kardus" (karton gelombang, kotak paket, dus kemasan cokelat)
- "Logam" (kaleng minuman/makanan, aluminium, besi, seng, tutup botol logam)
- "Kaca" (botol kaca, beling, toples kaca, cermin)
- "Residu" (popok, styrofoam, puntung rokok, sampah tercampur kotor yang tidak bisa didaur ulang)

Balas HANYA dengan JSON valid tanpa markdown fence, format:
{"detected":["Logam"],"confidencePct":90,"summary":"Kalimat singkat bahasa Indonesia maksimal 22 kata menjelaskan objek yang terlihat."}`;

function extractJsonObject(raw: string): Record<string, unknown> | null {
  const cleaned = raw.replace(/```json|```/gi, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end <= start) return null;
  try {
    return JSON.parse(cleaned.slice(start, end + 1)) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "Silakan masuk terlebih dahulu untuk menggunakan Vision AI.", fallback: true },
      { status: 401 }
    );
  }
  if (session.user.role !== Role.WARGA && session.user.role !== Role.SUPER_ADMIN) {
    return NextResponse.json(
      { error: "Vision AI Daur Ulang hanya tersedia untuk akun Warga dan Super Admin.", fallback: true },
      { status: 403 }
    );
  }

  const ip = getClientIp(req);
  const rl = checkRateLimit(`ai-detect:${session.user.id}:${ip}`, 5, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Batas deteksi foto tercapai. Coba lagi dalam ${rl.retryAfterSec} detik.`, fallback: true },
      { status: 429 }
    );
  }

  const rawBody = await req.json().catch(() => null);
  const parsed = inputSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Gambar tidak valid atau terlalu besar.", fallback: true },
      { status: 400 }
    );
  }

  const match = parsed.data.imageDataUrl.match(/^data:(image\/(?:jpeg|jpg|png|webp));base64,(.+)$/i);
  if (!match) {
    return NextResponse.json({ error: "Format base64 tidak valid.", fallback: true }, { status: 400 });
  }

  const imageBase64 = match[2];
  const decodedBytes = Buffer.from(imageBase64, "base64");
  const signature = detectImageSignature(decodedBytes);
  if (!signature) {
    return NextResponse.json(
      { error: "Isi gambar tidak valid. Unggah foto JPG, PNG, atau WebP asli.", fallback: true },
      { status: 400 }
    );
  }
  const mimeType = signature.mime;

  const llm = await runVisionLlm({
    systemPrompt: VISION_SYSTEM_PROMPT,
    userPrompt: "Identifikasi jenis sampah utama pada foto ini dan kembalikan JSON sesuai format.",
    imageBase64,
    mimeType,
    maxTokens: 220,
  });

  if (!llm) {
    return NextResponse.json({ fallback: true }, { status: 503 });
  }

  const json = extractJsonObject(llm.text);
  const rawDetected = Array.isArray(json?.detected) ? json.detected : [];
  const detected = [...new Set(rawDetected.filter((x): x is string => typeof x === "string" && ALLOWED_SET.has(x)))].slice(0, 3);

  if (detected.length === 0) {
    return NextResponse.json({ fallback: true }, { status: 422 });
  }

  const rawConf = typeof json?.confidencePct === "number" ? json.confidencePct : 85;
  const confidencePct = Math.min(99, Math.max(55, Math.round(rawConf)));
  const summary =
    typeof json?.summary === "string" && json.summary.trim().length > 5
      ? json.summary.trim()
      : `Terdeteksi ${detected.join(" & ")} melalui analisis Vision AI. Anda bisa langsung lanjut atau ubah centang di bawah bila kurang sesuai.`;

  return NextResponse.json({
    ok: true,
    detected,
    confidencePct,
    summary,
    provider: llm.provider,
    model: llm.model,
  });
}
