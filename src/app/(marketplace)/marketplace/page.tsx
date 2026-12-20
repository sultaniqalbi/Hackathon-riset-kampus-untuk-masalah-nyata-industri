import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { MarketplaceClient } from "@/features/marketplace/MarketplaceClient";

export const metadata: Metadata = {
  title: "Marketplace Daur Ulang",
};

export const dynamic = "force-dynamic";

export default async function MarketplacePage() {
  const [session, products] = await Promise.all([
    auth(),
    prisma.marketplaceProduct.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        seller: { select: { name: true } },
        tps: { select: { name: true } },
      },
    }),
  ]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8">
      <div>
        <span className="inline-block rounded-md bg-[#E6F2EF] px-3 py-1 text-xs font-semibold text-[#1D5C53]">
          Ekonomi Sirkular Bandung
        </span>
        <h1 className="mt-2 text-balance text-3xl font-extrabold tracking-tight text-[#1B2A28]">
          Marketplace Material &amp; Produk Hasil Olahan Sampah
        </h1>
        <p className="mt-1 text-sm text-[#4B5E5B]">
          Admin TPS &amp; Super Admin dapat menjual dan membeli produk olahan; Warga &amp; Pemantau dapat membeli langsung dari TPS Bandung.
        </p>
      </div>

      <MarketplaceClient
        userRole={session?.user?.role ?? null}
        initialProducts={products.map((p) => ({
          id: p.id,
          slug: p.slug,
          title: p.title,
          category: p.category,
          priceIdr: p.priceIdr,
          stock: p.stock,
          unit: p.unit,
          description: p.description,
          dataSource: p.dataSource,
          sellerName: p.seller.name,
          tpsName: p.tps?.name ?? null,
        }))}
      />
    </div>
  );
}
