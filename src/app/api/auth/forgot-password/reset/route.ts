import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { verifyOtpHash } from "@/lib/mailer";

const MAX_ATTEMPTS = 5;

const resetSchema = z.object({
  email: z.string().trim().email("Format alamat email tidak valid."),
  otp: z.string().trim().regex(/^\d{6}$/, "Kode OTP harus terdiri dari 6 digit angka."),
  newPassword: z.string().min(8, "Kata sandi baru minimal 8 karakter."),
});

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = resetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data permintaan tidak valid." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const { otp, newPassword } = parsed.data;

    const record = await prisma.passwordResetOtp.findFirst({
      where: {
        email,
        used: false,
        expiresAt: { gt: new Date() },
        attempts: { lt: MAX_ATTEMPTS },
      },
      orderBy: { createdAt: "desc" },
    });

    if (!record) {
      return NextResponse.json(
        { error: "Kode OTP tidak ditemukan, sudah kedaluwarsa, atau batas percobaan habis. Minta kode baru." },
        { status: 400 }
      );
    }

    if (!verifyOtpHash(email, otp, record.codeHash)) {
      const updated = await prisma.passwordResetOtp.update({
        where: { id: record.id },
        data: { attempts: { increment: 1 } },
        select: { attempts: true },
      });
      const remaining = Math.max(0, MAX_ATTEMPTS - updated.attempts);
      return NextResponse.json(
        { error: `Kode OTP salah. Sisa percobaan: ${remaining}` },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Email tidak terdaftar di sistem." },
        { status: 404 }
      );
    }

    const newPasswordHash = hashPassword(newPassword);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: { passwordHash: newPasswordHash },
      }),
      prisma.passwordResetOtp.update({
        where: { id: record.id },
        data: { used: true },
      }),
    ]);

    return NextResponse.json({
      ok: true,
      message: "Kata sandi berhasil diperbarui. Silakan masuk dengan kata sandi baru Anda.",
    });
  } catch (err) {
    console.error("[forgot-password/reset] error:", err);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat menyimpan kata sandi baru." },
      { status: 500 }
    );
  }
}
