import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { FAQ_ITEMS } from "@/features/chatbot/faq-data";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim().toLowerCase();
  const category = (searchParams.get("category") || "").trim();

  try {
    const entries = await prisma.faqEntry.findMany({
      where: {
        ...(category ? { category } : {}),
        ...(q
          ? {
              OR: [
                { question: { contains: q, mode: "insensitive" } },
                { answer: { contains: q, mode: "insensitive" } },
                { keywords: { contains: q, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      orderBy: { sortOrder: "asc" },
    });
    return NextResponse.json({ source: "database", items: entries });
  } catch {
    // Fallback aman bila tabel DB belum tersedia
    const filtered = FAQ_ITEMS.filter((item) => {
      if (category && item.category !== category) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        (item.keywords ?? "").toLowerCase().includes(q)
      );
    });
    return NextResponse.json({ source: "fallback", items: filtered });
  }
}
