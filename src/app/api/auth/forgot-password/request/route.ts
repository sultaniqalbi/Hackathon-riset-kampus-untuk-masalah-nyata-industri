import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashOtpCode, sendOtpEmail } from "@/lib/mailer";

const requestSchema = z.object({
  email: z.string().trim().email("Format alamat email tidak valid."),
});

const OTP_TTL_MS = 10 * 60 * 1000;

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Format email tidak valid." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Email tidak terdaftar di sistem." },
        { status: 404 }
      );
    }

    const code = String(crypto.randomInt(100000, 1000000));
    const codeHash = hashOtpCode(email, code);
    const expiresAt = new Date(Date.now() + OTP_TTL_MS);

    await prisma.$transaction([
      prisma.passwordResetOtp.updateMany({
        where: { email, used: false },
        data: { used: true },
      }),
      prisma.passwordResetOtp.create({
        data: {
          email,
          codeHash,
          expiresAt,
        },
      }),
    ]);

    const delivery = await sendOtpEmail(email, code);

    if (delivery.mode === "dev_preview" && process.env.NODE_ENV !== "production") {
      return NextResponse.json({
        ok: true,
        delivery: "dev_preview",
        devOtp: code,
        message: "SMTP belum diisi di .env — kode OTP dev ditampilkan untuk uji coba.",
      });
    }

    if (delivery.delivered) {
      return NextResponse.json({
        ok: true,
        delivery: "email",
        message: "Kode OTP 6 digit telah dikirim ke email Anda.",
      });
    }

    return NextResponse.json(
      { error: "Layanan email SMTP belum dikonfigurasi pada server." },
      { status: 503 }
    );
  } catch (err) {
    console.error("[forgot-password/request] error:", err);
    return NextResponse.json(
      { error: "Gagal mengirim kode OTP. Periksa konfigurasi SMTP atau coba lagi." },
      { status: 500 }
    );
  }
}
