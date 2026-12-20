import fs from "node:fs/promises";
import path from "node:path";

const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 5 * 1024 * 1024;

export async function uploadReportPhoto(file: File): Promise<{ url?: string; error?: string }> {
  if (!ALLOWED_MIME.has(file.type)) {
    return { error: "Format foto harus JPG, PNG, atau WebP." };
  }
  if (file.size > MAX_BYTES) {
    return { error: "Ukuran foto maksimal 5 MB." };
  }

  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const filename = `report-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const bytes = Buffer.from(await file.arrayBuffer());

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
        "Content-Type": file.type,
        "x-upsert": "true",
      },
      body: bytes,
    });
    if (!uploadRes.ok) {
      const detail = await uploadRes.text().catch(() => "");
      return { error: `Gagal mengunggah foto ke Supabase Storage (${uploadRes.status}): ${detail.slice(0, 120)}` };
    }
    return { url: `${supabaseUrl}/storage/v1/object/public/${bucket}/${filename}` };
  }

  if (process.env.VERCEL) {
    return {
      error: "Upload foto membutuhkan NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY pada environment Vercel.",
    };
  }

  // Fallback lokal (development)
  const uploadDir = path.join(process.cwd(), "public", "uploads", "reports");
  await fs.mkdir(uploadDir, { recursive: true });
  await fs.writeFile(path.join(uploadDir, filename), bytes);
  return { url: `/uploads/reports/${filename}` };
}
