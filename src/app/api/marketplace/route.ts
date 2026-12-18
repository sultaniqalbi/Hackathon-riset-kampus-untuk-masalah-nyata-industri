import { DataSource, Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiRole } from "@/lib/rbac";

export const dynamic = "force-dynamic";

const createProductSchema = z.object({
  title: z.string().min(4).max(120),
  category: z.enum(["Kompos", "Plastik Cacah", "Paving Blok", "Maggot BSF", "Kertas Daur Ulang"]),
  priceIdr: z.coerce.number().int().positive().max(100000000),
  stock: z.coerce.number().int().min(1).max(100000),
  unit: z.string().min(1).max(20),
  description: z.string().min(10).max(600),
  tpsId: z.string().optional(),
});

const orderSchema = z.object({
  productId: z.string().min(1),
  quantity: z.coerce.number().int().min(1).max(1000),
  shippingNote: z.string().max(240).optional(),
});

export async function GET() {
  const products = await prisma.marketplaceProduct.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      seller: { select: { name: true, role: true } },
      tps: { select: { code: true, name: true } },
    },
  });
  return NextResponse.json({ products });
}

export async function POST(req: Request) {
  const { session, error } = await requireApiRole([Role.ADMIN_TPS, Role.SUPER_ADMIN]);
  if (error) return error;

  const body = await req.json().catch(() => null);
  const parsed = createProductSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Data produk tidak valid." }, { status: 400 });
  }

  const slug =
    parsed.data.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") +
    "-" +
    Date.now().toString().slice(-4);

  const product = await prisma.marketplaceProduct.create({
    data: {
      slug,
      sellerId: session!.user.id,
      tpsId: parsed.data.tpsId || session!.user.assignedTpsId || null,
      title: parsed.data.title,
      category: parsed.data.category,
      priceIdr: parsed.data.priceIdr,
      stock: parsed.data.stock,
      unit: parsed.data.unit,
      description: parsed.data.description,
      dataSource: DataSource.REAL_OPEN_DATA,
    },
    include: {
      seller: { select: { name: true, role: true } },
      tps: { select: { code: true, name: true } },
    },
  });

  return NextResponse.json({ product }, { status: 201 });
}

export async function PUT(req: Request) {
  const { session, error } = await requireApiRole([Role.WARGA, Role.PEMANTAU, Role.ADMIN_TPS, Role.SUPER_ADMIN]);
  if (error) return error;

  const body = await req.json().catch(() => null);
  const parsed = orderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Jumlah pesanan tidak valid." }, { status: 400 });
  }

  const product = await prisma.marketplaceProduct.findUnique({ where: { id: parsed.data.productId } });
  if (!product) {
    return NextResponse.json({ error: "Produk tidak ditemukan." }, { status: 404 });
  }
  if (product.stock < parsed.data.quantity) {
    return NextResponse.json({ error: `Stok tersisa ${product.stock} ${product.unit}.` }, { status: 409 });
  }

  const order = await prisma.$transaction(async (tx) => {
    await tx.marketplaceProduct.update({
      where: { id: product.id },
      data: { stock: { decrement: parsed.data.quantity } },
    });
    return tx.marketplaceOrder.create({
      data: {
        productId: product.id,
        buyerId: session!.user.id,
        quantity: parsed.data.quantity,
        totalIdr: product.priceIdr * parsed.data.quantity,
        shippingNote: parsed.data.shippingNote || null,
      },
    });
  });

  return NextResponse.json({ order }, { status: 201 });
}
