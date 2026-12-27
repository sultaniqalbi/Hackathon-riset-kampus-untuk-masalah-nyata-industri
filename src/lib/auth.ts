import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";
import { verifyRecaptchaToken } from "@/lib/recaptcha";

const MAX_FAILED_ATTEMPTS = 5;

class CustomAuthError extends CredentialsSignin {
  constructor(code: string) {
    super();
    this.code = code;
  }
}

const loginSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(6).max(128),
  recaptchaToken: z.string().optional(),
});

export function isGoogleAuthConfigured(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

const providers = [
  Credentials({
    name: "Email & Kata Sandi",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Kata Sandi", type: "password" },
      recaptchaToken: { label: "reCAPTCHA", type: "text" },
    },
    async authorize(raw) {
      const parsed = loginSchema.safeParse(raw);
      if (!parsed.success) {
        throw new CustomAuthError("invalid_format");
      }

      const captcha = await verifyRecaptchaToken(parsed.data.recaptchaToken);
      if (!captcha.ok) {
        throw new CustomAuthError("captcha_failed");
      }

      const normalizedEmail = parsed.data.email.toLowerCase().trim();
      const user = await prisma.user.findUnique({
        where: { email: normalizedEmail },
      });
      if (!user || !user.passwordHash) {
        throw new CustomAuthError("bad_credentials");
      }

      const now = new Date();
      if (user.lockedUntil && user.lockedUntil > now) {
        const minsLeft = Math.max(1, Math.ceil((user.lockedUntil.getTime() - now.getTime()) / 60_000));
        throw new CustomAuthError(`locked:${minsLeft}`);
      }

      const valid = await verifyPassword(parsed.data.password, user.passwordHash);
      if (!valid) {
        const nextAttempts = user.failedLoginAttempts + 1;
        if (nextAttempts >= MAX_FAILED_ATTEMPTS) {
          const nextLevel = user.lockoutLevel + 1;
          const lockMinutes = Math.min(nextLevel * 5, 60);
          await prisma.user.update({
            where: { id: user.id },
            data: {
              failedLoginAttempts: 0,
              lockoutLevel: nextLevel,
              lockedUntil: new Date(Date.now() + lockMinutes * 60_000),
            },
          });
          throw new CustomAuthError(`locked:${lockMinutes}`);
        }

        await prisma.user.update({
          where: { id: user.id },
          data: { failedLoginAttempts: nextAttempts },
        });
        const remaining = MAX_FAILED_ATTEMPTS - nextAttempts;
        throw new CustomAuthError(`bad_creds:${remaining}`);
      }

      if (user.failedLoginAttempts > 0 || user.lockoutLevel > 0 || user.lockedUntil) {
        await prisma.user.update({
          where: { id: user.id },
          data: { failedLoginAttempts: 0, lockoutLevel: 0, lockedUntil: null },
        });
      }

      return {
        id: user.id,
        userNumber: user.userNumber,
        email: user.email,
        name: user.name,
        role: user.role,
        assignedTpsId: user.assignedTpsId,
      };
    },
  }),
  ...(isGoogleAuthConfigured()
    ? [
        Google({
          clientId: process.env.GOOGLE_CLIENT_ID!,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
        }),
      ]
    : []),
];

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers,
  session: { strategy: "jwt", maxAge: 60 * 60 * 8 },
  pages: { signIn: "/login" },
  trustHost: true,
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider === "google" && user.email) {
        const emailVerified = (profile as { email_verified?: boolean } | undefined)?.email_verified;
        if (emailVerified !== true) return false;

        const normalizedEmail = user.email.toLowerCase().trim();
        const existing = await prisma.user.findUnique({
          where: { email: normalizedEmail },
        });

        // Cegah OAuth auto-link pada akun privileged yang memakai kata sandi atau bentrok googleId lain
        if (
          existing &&
          existing.passwordHash &&
          !existing.googleId &&
          existing.role !== Role.WARGA
        ) {
          return false;
        }
        if (existing?.googleId && existing.googleId !== account.providerAccountId) {
          return false;
        }

        const dbUser = existing
          ? await prisma.user.update({
              where: { id: existing.id },
              data: {
                name: user.name || existing.name,
                googleId: account.providerAccountId,
                // Hapus passwordHash tak terverifikasi saat pertama kali ditautkan ke Google agar mencegah pre-account takeover
                ...(!existing.googleId && existing.passwordHash ? { passwordHash: null } : {}),
              },
            })
          : await prisma.user.create({
              data: {
                email: normalizedEmail,
                name: user.name || normalizedEmail.split("@")[0],
                googleId: account.providerAccountId,
                role: Role.WARGA,
              },
            });

        user.id = dbUser.id;
        (user as { userNumber?: number }).userNumber = dbUser.userNumber;
        (user as { role?: Role }).role = dbUser.role;
        (user as { assignedTpsId?: string | null }).assignedTpsId = dbUser.assignedTpsId;
      }
      return true;
    },
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.userNumber = (user as { userNumber?: number }).userNumber ?? null;
        token.role = (user as { role?: Role }).role ?? Role.WARGA;
        token.assignedTpsId = (user as { assignedTpsId?: string | null }).assignedTpsId ?? null;
      } else if (token.id && token.userNumber == null) {
        const dbUser = await prisma.user.findUnique({
          where: { id: String(token.id) },
          select: { userNumber: true },
        });
        if (dbUser) {
          token.userNumber = dbUser.userNumber;
        }
      }
      if (trigger === "update" && session && typeof (session as { name?: unknown }).name === "string") {
        token.name = (session as { name: string }).name;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id ?? "");
        session.user.userNumber = typeof token.userNumber === "number" ? token.userNumber : null;
        session.user.role = (token.role as Role) ?? Role.WARGA;
        session.user.assignedTpsId = (token.assignedTpsId as string | null) ?? null;
      }
      return session;
    },
  },
});
