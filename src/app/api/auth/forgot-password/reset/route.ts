import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword, validateStrongPassword } from "@/lib/password";
import { verifyOtpHash } from "@/lib/mailer";
import { checkRateLimit, getClientIp } from "@/lib/sanitize";

const MAX_ATTEMPTS = 5;

const resetSchema = z.object({
  email: z.string().trim().email("Format alamat email tidak valid.").max(254),
  otp: z.string().trim().regex(/^\d{6}$/, "Kode OTP harus terdiri dari 6 digit angka."),
  newPassword: z
    .string()
    .min(8, "Kata sandi baru minimal 8 karakter.")
    .max(128, "Kata sandi maksimal 128 karakter."),
});

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const ipLimit = checkRateLimit(`forgot_reset:${ip}`, 8, 60_000);
    if (!ipLimit.allowed) {
      return NextResponse.json(
        { error: `Terlalu banyak percobaan atur ulang sandi. Coba lagi dalam ${ipLimit.retryAfterSec} detik.` },
        { status: 429 }
      );
    }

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

    const pwError = validateStrongPassword(newPassword);
    if (pwError) {
      return NextResponse.json({ error: pwError }, { status: 400 });
    }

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
      const bumped = await prisma.passwordResetOtp.updateMany({
        where: { id: record.id, used: false, attempts: { lt: MAX_ATTEMPTS } },
        data: { attempts: { increment: 1 } },
      });
      if (bumped.count === 0) {
        return NextResponse.json(
          { error: "Batas percobaan OTP telah habis. Minta kode OTP baru." },
          { status: 400 }
        );
      }
      const remaining = Math.max(0, MAX_ATTEMPTS - (record.attempts + 1));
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
        { error: "Kode OTP tidak valid atau sudah kedaluwarsa." },
        { status: 400 }
      );
    }

    const newPasswordHash = await hashPassword(newPassword);

    const consumed = await prisma.$transaction(async (tx) => {
      const mark = await tx.passwordResetOtp.updateMany({
        where: {
          id: record.id,
          used: false,
          attempts: { lt: MAX_ATTEMPTS },
          expiresAt: { gt: new Date() },
        },
        data: { used: true },
      });
      if (mark.count !== 1) return false;

      await tx.user.update({
        where: { id: user.id },
        data: {
          passwordHash: newPasswordHash,
          failedLoginAttempts: 0,
          lockoutLevel: 0,
          lockedUntil: null,
        },
      });
      return true;
    });

    if (!consumed) {
      return NextResponse.json(
        { error: "Kode OTP sudah dipakai atau kedaluwarsa. Minta kode baru." },
        { status: 400 }
      );
    }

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
