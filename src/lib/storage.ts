import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

const MAX_BYTES = 5 * 1024 * 1024;

export function detectImageSignature(
  bytes: Buffer
): { mime: "image/jpeg" | "image/png" | "image/webp"; ext: "jpg" | "png" | "webp" } | null {
  if (bytes.length < 12) return null;
  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mime: "image/jpeg", ext: "jpg" };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { mime: "image/png", ext: "png" };
  }
  // WebP: RIFF....WEBP
  if (
    bytes.subarray(0, 4).toString("ascii") === "RIFF" &&
    bytes.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { mime: "image/webp", ext: "webp" };
  }
  return null;
}

async function uploadImageToStorage(
  file: File,
  prefix: "report" | "deposit",
  localSubdir: "reports" | "deposits"
): Promise<{ url?: string; error?: string }> {
  if (file.size === 0 || file.size > MAX_BYTES) {
    return { error: "Ukuran foto harus antara 1 byte hingga 5 MB." };
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const detected = detectImageSignature(bytes);
  if (!detected) {
    return { error: "Isi file tidak valid. Unggah foto JPG, PNG, atau WebP asli." };
  }

  const filename = `${prefix}-${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${detected.ext}`;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || "report-photos";

  // Production / Vercel: upload ke Supabase Storage (filesystem Vercel bersifat read-only)
  if (supabaseUrl && serviceKey) {
    const uploadRes = await fetch(`${supabaseUrl}/storage/v1/object/${bucket}/${filename}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${serviceKey}`,
        apikey: serviceKey,
        "Content-Type": detected.mime,
        "x-upsert": "true",
      },
      body: bytes,
    });
    if (!uploadRes.ok) {
      const detail = await uploadRes.text().catch(() => "");
      console.error("[storage] Supabase upload failed:", uploadRes.status, detail.slice(0, 240));
      return { error: "Gagal mengunggah foto ke penyimpanan. Coba lagi sesaat lagi." };
    }
    return { url: `${supabaseUrl}/storage/v1/object/public/${bucket}/${filename}` };
  }

  if (process.env.VERCEL) {
    return {
      error: "Layanan penyimpanan foto belum dikonfigurasi pada server.",
    };
  }

  // Fallback lokal (development)
  const uploadDir = path.join(process.cwd(), "public", "uploads", localSubdir);
  await fs.mkdir(uploadDir, { recursive: true });
  await fs.writeFile(path.join(uploadDir, filename), bytes);
  return { url: `/uploads/${localSubdir}/${filename}` };
}

export async function uploadReportPhoto(file: File): Promise<{ url?: string; error?: string }> {
  return uploadImageToStorage(file, "report", "reports");
}

export async function uploadDepositPhoto(file: File): Promise<{ url?: string; error?: string }> {
  return uploadImageToStorage(file, "deposit", "deposits");
}
