import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";
import { verifyRecaptchaToken } from "@/lib/recaptcha";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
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
      if (!parsed.success) return null;

      const captcha = await verifyRecaptchaToken(parsed.data.recaptchaToken);
      if (!captcha.ok) return null;

      const user = await prisma.user.findUnique({
        where: { email: parsed.data.email.toLowerCase().trim() },
      });
      if (!user || !user.passwordHash) return null;
      if (!verifyPassword(parsed.data.password, user.passwordHash)) return null;

      return {
        id: user.id,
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
  session: { strategy: "jwt" },
  pages: { signIn: "/?login=1" },
  trustHost: true,
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google" && user.email) {
        const dbUser = await prisma.user.upsert({
          where: { email: user.email.toLowerCase() },
          update: {
            name: user.name || user.email.split("@")[0],
            googleId: account.providerAccountId,
          },
          create: {
            email: user.email.toLowerCase(),
            name: user.name || user.email.split("@")[0],
            googleId: account.providerAccountId,
            role: Role.WARGA,
          },
        });
        user.id = dbUser.id;
        (user as { role?: Role }).role = dbUser.role;
        (user as { assignedTpsId?: string | null }).assignedTpsId = dbUser.assignedTpsId;
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: Role }).role ?? Role.WARGA;
        token.assignedTpsId = (user as { assignedTpsId?: string | null }).assignedTpsId ?? null;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id ?? "");
        session.user.role = (token.role as Role) ?? Role.WARGA;
        session.user.assignedTpsId = (token.assignedTpsId as string | null) ?? null;
      }
      return session;
    },
  },
});
