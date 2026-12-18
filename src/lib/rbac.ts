import { Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
export { ROLE_LABELS } from "@/lib/roles";

export async function requireApiRole(allowed: Role[]) {
  const session = await auth();
  if (!session?.user) {
    return {
      session: null,
      error: NextResponse.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 }),
    };
  }
  if (!allowed.includes(session.user.role)) {
    return {
      session: null,
      error: NextResponse.json({ error: "Akses ditolak untuk peran Anda." }, { status: 403 }),
    };
  }
  return { session, error: null };
}
