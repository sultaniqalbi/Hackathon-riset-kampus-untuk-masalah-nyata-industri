import { Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword, validateStrongPassword } from "@/lib/password";
import { verifyRecaptchaToken } from "@/lib/recaptcha";
import { assertSafeText, checkRateLimit, getClientIp } from "@/lib/sanitize";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter.").max(80),
  email: z.string().trim().email("Format alamat email tidak valid.").max(254),
  password: z.string().min(8).max(128),
  recaptchaToken: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const ipLimit = checkRateLimit(`auth_register:${ip}`, 5, 60_000);
    if (!ipLimit.allowed) {
      return NextResponse.json(
        { error: `Terlalu banyak percobaan pendaftaran. Coba lagi dalam ${ipLimit.retryAfterSec} detik.` },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Isian pendaftaran tidak valid." },
        { status: 400 }
      );
    }

    const nameErr = assertSafeText(parsed.data.name, "nama");
    if (nameErr) {
      return NextResponse.json({ error: nameErr }, { status: 400 });
    }

    const captcha = await verifyRecaptchaToken(parsed.data.recaptchaToken);
    if (!captcha.ok) {
      return NextResponse.json(
        { error: captcha.reason || "Verifikasi reCAPTCHA gagal." },
        { status: 400 }
      );
    }

    const pwError = validateStrongPassword(parsed.data.password);
    if (pwError) {
      return NextResponse.json({ error: pwError }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase().trim();
    const existing = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });
    if (existing) {
      return NextResponse.json(
        { error: "Email sudah terdaftar. Silakan masuk atau gunakan Lupa Kata Sandi." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);
    await prisma.user.create({
      data: {
        email,
        name: parsed.data.name,
        passwordHash,
        role: Role.WARGA,
      },
    });

    return NextResponse.json({
      ok: true,
      message: "Akun berhasil dibuat. Silakan masuk dengan email dan kata sandi Anda.",
    });
  } catch (err) {
    console.error("[auth/register] error:", err);
    return NextResponse.json(
      { error: "Gagal mendaftarkan akun. Coba lagi sesaat lagi." },
      { status: 500 }
    );
  }
}
