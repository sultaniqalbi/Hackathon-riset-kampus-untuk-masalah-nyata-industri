import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { verifyOtpHash } from "@/lib/mailer";
import { checkRateLimit, getClientIp } from "@/lib/sanitize";

const MAX_ATTEMPTS = 5;

const verifySchema = z.object({
  email: z.string().trim().email("Format alamat email tidak valid.").max(254),
  otp: z.string().trim().regex(/^\d{6}$/, "Kode OTP harus terdiri dari 6 digit angka."),
});

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const ipLimit = checkRateLimit(`forgot_verify:${ip}`, 10, 60_000);
    if (!ipLimit.allowed) {
      return NextResponse.json(
        { error: `Terlalu banyak percobaan verifikasi. Coba lagi dalam ${ipLimit.retryAfterSec} detik.` },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data OTP tidak valid." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const { otp } = parsed.data;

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
        { error: "Kode OTP tidak ditemukan atau sudah kedaluwarsa. Silakan kirim ulang." },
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
          { error: "Batas percobaan OTP habis. Silakan minta kode baru." },
          { status: 400 }
        );
      }
      const remaining = Math.max(0, MAX_ATTEMPTS - (record.attempts + 1));
      return NextResponse.json(
        { error: `Kode OTP belum sesuai. Sisa percobaan: ${remaining}.` },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      message: "Kode OTP terverifikasi. Silakan buat kata sandi baru Anda.",
    });
  } catch (err) {
    console.error("[forgot-password/verify] error:", err);
    return NextResponse.json(
      { error: "Gagal memverifikasi kode OTP. Coba lagi sesaat lagi." },
      { status: 500 }
    );
  }
}
