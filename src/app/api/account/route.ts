import { Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hashPassword, validateStrongPassword, verifyPassword } from "@/lib/password";
import { assertSafeText, checkRateLimit } from "@/lib/sanitize";

export const dynamic = "force-dynamic";

const ALLOWED_ROLES = new Set<Role>([Role.WARGA, Role.ADMIN_TPS, Role.PEMANTAU]);

const updateAccountSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter.").max(100),
  currentPassword: z.string().optional(),
  newPassword: z.string().optional(),
});

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 });
  }
  if (!ALLOWED_ROLES.has(session.user.role)) {
    return NextResponse.json(
      { error: "Fitur ubah akun hanya tersedia untuk akun Warga dan Admin TPS/TPA." },
      { status: 403 }
    );
  }

  const rl = checkRateLimit(`account_patch:${session.user.id}`, 8, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Terlalu banyak permintaan ubah akun. Coba lagi dalam ${rl.retryAfterSec} detik.` },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = updateAccountSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data akun tidak valid." },
      { status: 400 }
    );
  }

  const nameErr = assertSafeText(parsed.data.name, "nama");
  if (nameErr) {
    return NextResponse.json({ error: nameErr }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, passwordHash: true },
  });
  if (!user) {
    return NextResponse.json({ error: "Akun tidak ditemukan." }, { status: 404 });
  }

  const updateData: { name: string; passwordHash?: string } = {
    name: parsed.data.name,
  };

  const nextPass = parsed.data.newPassword || "";
  if (nextPass.length > 0) {
    const pwErr = validateStrongPassword(nextPass);
    if (pwErr) {
      return NextResponse.json({ error: pwErr }, { status: 400 });
    }
    if (user.passwordHash) {
      const curr = parsed.data.currentPassword || "";
      if (!curr) {
        return NextResponse.json(
          { error: "Masukkan kata sandi saat ini untuk mengubah kata sandi." },
          { status: 400 }
        );
      }
      const ok = await verifyPassword(curr, user.passwordHash);
      if (!ok) {
        return NextResponse.json(
          { error: "Kata sandi saat ini tidak sesuai." },
          { status: 400 }
        );
      }
    }
    updateData.passwordHash = await hashPassword(nextPass);
  }

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: updateData,
    select: { name: true, email: true, role: true, userNumber: true },
  });

  return NextResponse.json({ user: updated });
}
