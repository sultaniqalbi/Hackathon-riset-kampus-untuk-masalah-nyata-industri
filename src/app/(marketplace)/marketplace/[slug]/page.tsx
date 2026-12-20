import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, Package, Store } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatRp } from "@/lib/geo/bandung-math";
import { DataSourceBadge } from "@/components/ui/DataSourceBadge";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.marketplaceProduct.findUnique({
    where: { slug },
    select: { title: true, description: true },
  });
  if (!product) {
    return { title: "Produk Tidak Ditemukan" };
  }
  return {
    title: product.title,
    description: product.description,
  };
}

export default async function MarketplaceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await prisma.marketplaceProduct.findUnique({
    where: { slug },
    include: {
      seller: { select: { name: true } },
      tps: { select: { code: true, name: true, address: true, kecamatan: true } },
    },
  });

  if (!product) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <Link
        href="/marketplace"
        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-[#1D5C53] transition-colors hover:bg-[#E6F2EF]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Kembali ke Katalog Marketplace</span>
      </Link>

      <article className="overflow-hidden rounded-2xl border border-[#D1DDD9] bg-[#FFFFFF] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-md bg-[#E6F2EF] px-3 py-1 text-xs font-semibold text-[#1D5C53]">
            {product.category}
          </span>
          <DataSourceBadge source={product.dataSource} />
        </div>

        <h1 className="mt-3 text-balance text-2xl font-extrabold tracking-tight text-[#1B2A28] sm:text-3xl">
          {product.title}
        </h1>

        <p className="mt-3 max-w-[64ch] text-base leading-relaxed text-[#4B5E5B]">
          {product.description}
        </p>

        <div className="mt-6 grid gap-4 border-y border-[#D1DDD9] py-5 sm:grid-cols-3">
          <div>
            <div className="text-xs font-medium text-[#4B5E5B]">Harga Satuan</div>
            <div className="mt-1 text-2xl font-extrabold tabular-nums text-[#1D5C53]">
              {formatRp(product.priceIdr)}{" "}
              <span className="text-xs font-normal text-[#4B5E5B]">/ {product.unit}</span>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Package className="mt-0.5 h-5 w-5 shrink-0 text-[#1D5C53]" aria-hidden="true" />
            <div>
              <div className="text-xs font-medium text-[#4B5E5B]">Stok Tersedia</div>
              <div className="mt-1 text-base font-bold tabular-nums text-[#1B2A28]">
                {product.stock} {product.unit}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Store className="mt-0.5 h-5 w-5 shrink-0 text-[#1D5C53]" aria-hidden="true" />
            <div>
              <div className="text-xs font-medium text-[#4B5E5B]">Penjual / Unit TPS</div>
              <div className="mt-1 text-base font-bold text-[#1B2A28]">
                {product.tps?.name ?? product.seller.name}
              </div>
            </div>
          </div>
        </div>

        {product.tps && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#D1DDD9] bg-[#F9FBF9] p-4 text-sm text-[#4B5E5B]">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#1D5C53]" aria-hidden="true" />
            <div>
              <div className="font-semibold text-[#1B2A28]">
                Lokasi Pengambilan: {product.tps.name} ({product.tps.code})
              </div>
              <div className="mt-0.5 text-xs">
                {product.tps.address} · Kec. {product.tps.kecamatan}
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            href="/marketplace"
            className="inline-flex min-h-[48px] items-center rounded-lg bg-[#D97706] px-6 py-2.5 text-sm font-bold text-[#FFFFFF] transition-colors hover:bg-[#B45309]"
          >
            Pesan di Katalog Marketplace
          </Link>
          <Link
            href="/peta"
            className="inline-flex min-h-[48px] items-center rounded-lg border border-[#1D5C53] bg-[#FFFFFF] px-5 py-2.5 text-sm font-semibold text-[#1D5C53] transition-colors hover:bg-[#E6F2EF]"
          >
            Lihat Lokasi TPS di Peta
          </Link>
        </div>
      </article>
    </div>
  );
}
