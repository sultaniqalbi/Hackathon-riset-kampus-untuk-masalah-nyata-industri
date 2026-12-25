import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashOtpCode, sendOtpEmail } from "@/lib/mailer";
import { checkRateLimit, getClientIp } from "@/lib/sanitize";

const requestSchema = z.object({
  email: z.string().trim().email("Format alamat email tidak valid.").max(254),
});

const OTP_TTL_MS = 10 * 60 * 1000;
const OTP_COOLDOWN_MS = 60 * 1000;
const OTP_MAX_PER_HOUR = 5;
const GENERIC_SENT_MSG =
  "Jika email terdaftar, kode OTP 6 digit telah dikirim ke inbox Anda.";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const ipLimit = checkRateLimit(`forgot_req:${ip}`, 6, 60_000);
    if (!ipLimit.allowed) {
      return NextResponse.json(
        { error: `Terlalu banyak permintaan dari perangkat ini. Coba lagi dalam ${ipLimit.retryAfterSec} detik.` },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Format email tidak valid." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const now = Date.now();

    // Cooldown 60 detik & batas 5 permintaan per jam berbasis DB
    const [latestOtp, recentCount] = await Promise.all([
      prisma.passwordResetOtp.findFirst({
        where: { email },
        orderBy: { createdAt: "desc" },
        select: { createdAt: true },
      }),
      prisma.passwordResetOtp.count({
        where: {
          email,
          createdAt: { gt: new Date(now - 60 * 60 * 1000) },
        },
      }),
    ]);

    if (latestOtp && now - latestOtp.createdAt.getTime() < OTP_COOLDOWN_MS) {
      return NextResponse.json(
        { error: "Tunggu 60 detik sebelum meminta kode OTP baru." },
        { status: 429 }
      );
    }
    if (recentCount >= OTP_MAX_PER_HOUR) {
      return NextResponse.json(
        { error: "Terlalu banyak permintaan OTP. Coba lagi dalam 1 jam." },
        { status: 429 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true },
    });

    // Anti-enumeration: selalu kembalikan respons 200 generik walau email tidak ditemukan
    if (!user) {
      return NextResponse.json({
        ok: true,
        delivery: "email",
        message: GENERIC_SENT_MSG,
      });
    }

    const code = String(crypto.randomInt(100000, 1000000));
    const codeHash = hashOtpCode(email, code);
    const expiresAt = new Date(now + OTP_TTL_MS);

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

    if (
      delivery.mode === "dev_preview" &&
      process.env.NODE_ENV !== "production" &&
      process.env.ALLOW_DEV_OTP_PREVIEW === "true"
    ) {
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
        message: GENERIC_SENT_MSG,
      });
    }

    return NextResponse.json(
      { error: "Layanan email SMTP belum dikonfigurasi pada server." },
      { status: 503 }
    );
  } catch (err) {
    console.error("[forgot-password/request] error:", err);
    return NextResponse.json(
      { error: "Gagal mengirim kode OTP. Coba lagi sesaat lagi." },
      { status: 500 }
    );
  }
}
