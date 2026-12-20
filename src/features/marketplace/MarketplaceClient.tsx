"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Role } from "@prisma/client";
import { ShoppingBag, PlusCircle, CheckCircle2, AlertCircle, X, ArrowUpRight } from "lucide-react";
import { formatRp } from "@/lib/geo/bandung-math";
import { DataSourceBadge } from "@/components/ui/DataSourceBadge";
import { useLoginModal } from "@/components/providers/LoginModalContext";
import { MorphButton, SharedPill } from "@/components/motion/Primitives";

interface ProductItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  priceIdr: number;
  stock: number;
  unit: string;
  description: string;
  dataSource: "REAL_OPEN_DATA" | "SIMULATED_DUMMY";
  sellerName: string;
  tpsName: string | null;
}

const CATEGORIES = ["Semua", "Kompos", "Plastik Cacah", "Paving Blok", "Maggot BSF", "Kertas Daur Ulang"] as const;

export function MarketplaceClient({
  initialProducts,
  userRole,
}: {
  initialProducts: ProductItem[];
  userRole: Role | null;
}) {
  const { openLogin } = useLoginModal();
  const [products, setProducts] = useState(initialProducts);
  const [category, setCategory] = useState<string>("Semua");
  const [mode, setMode] = useState<"buy" | "sell">("buy");
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Native <dialog> order modal (Modern Web Guidance)
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const pressedOutsideRef = useRef(false);
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);
  const [orderQty, setOrderQty] = useState("1");
  const [shippingNote, setShippingNote] = useState("");
  const [orderSubmitting, setOrderSubmitting] = useState(false);

  // Form Seller
  const [title, setTitle] = useState("");
  const [newCat, setNewCat] = useState("Kompos");
  const [priceIdr, setPriceIdr] = useState("");
  const [stock, setStock] = useState("");
  const [unit, setUnit] = useState("kg");
  const [description, setDescription] = useState("");
  const [productSubmitting, setProductSubmitting] = useState(false);

  const canSell = userRole === Role.ADMIN_TPS || userRole === Role.SUPER_ADMIN;
  const visible = products.filter((p) => category === "Semua" || p.category === category);

  function openBuyModal(product: ProductItem) {
    setSelectedProduct(product);
    setOrderQty("1");
    setShippingNote("");
    dialogRef.current?.showModal();
  }

  function isPointerOutside(e: React.PointerEvent<HTMLDialogElement>): boolean {
    const dialog = dialogRef.current;
    if (!dialog) return false;
    const rect = dialog.getBoundingClientRect();
    return (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    );
  }

  async function submitOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedProduct || orderSubmitting) return;
    setOrderSubmitting(true);
    setNotice(null);
    try {
      const res = await fetch("/api/marketplace", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: selectedProduct.id,
          quantity: Number(orderQty),
          shippingNote,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNotice({ type: "err", text: data.error || "Gagal membuat pesanan." });
      } else {
        const qtyNum = Number(orderQty);
        setProducts((prev) =>
          prev.map((p) => (p.id === selectedProduct.id ? { ...p, stock: p.stock - qtyNum } : p))
        );
        setNotice({
          type: "ok",
          text: `Pesanan ${qtyNum} ${selectedProduct.unit} ${selectedProduct.title} berhasil dibuat (${formatRp(data.order.totalIdr)}).`,
        });
      }
      dialogRef.current?.close();
    } catch {
      setNotice({ type: "err", text: "Gagal terhubung ke server. Coba lagi." });
    } finally {
      setOrderSubmitting(false);
    }
  }

  async function submitProduct(e: React.FormEvent) {
    e.preventDefault();
    if (productSubmitting) return;
    setProductSubmitting(true);
    setNotice(null);
    try {
      const res = await fetch("/api/marketplace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category: newCat,
          priceIdr: Number(priceIdr),
          stock: Number(stock),
          unit,
          description,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNotice({ type: "err", text: data.error || "Gagal menambahkan produk." });
        return;
      }
      const p = data.product;
      setProducts((prev) => [
        {
          id: p.id,
          slug: p.slug,
          title: p.title,
          category: p.category,
          priceIdr: p.priceIdr,
          stock: p.stock,
          unit: p.unit,
          description: p.description,
          dataSource: p.dataSource,
          sellerName: p.seller?.name ?? "Admin TPS",
          tpsName: p.tps?.name ?? null,
        },
        ...prev,
      ]);
      setTitle("");
      setPriceIdr("");
      setStock("");
      setDescription("");
      setMode("buy");
      setNotice({ type: "ok", text: `Produk "${p.title}" berhasil dipublikasikan ke Marketplace.` });
    } catch {
      setNotice({ type: "err", text: "Gagal terhubung ke server. Coba lagi." });
    } finally {
      setProductSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter kategori produk">
          {CATEGORIES.map((c) => {
            const active = category === c;
            return (
              <button
                key={c}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(c)}
                className={
                  active
                    ? "relative min-h-[44px] rounded-full px-3.5 py-1.5 text-xs font-bold text-[#FFFFFF]"
                    : "relative min-h-[44px] rounded-full bg-[#E6F2EF] px-3.5 py-1.5 text-xs font-semibold text-[#1D5C53] transition-colors hover:bg-[#D1DDD9]"
                }
              >
                {active && <SharedPill layoutId="market-cat-pill" className="rounded-full bg-[#1D5C53]" />}
                <span className="relative z-10">{c}</span>
              </button>
            );
          })}
        </div>

        {canSell && (
          <button
            type="button"
            onClick={() => setMode(mode === "buy" ? "sell" : "buy")}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#D97706] px-4 py-2 text-xs font-bold text-[#FFFFFF] transition-colors hover:bg-[#B45309]"
          >
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            <span>{mode === "buy" ? "Mode Seller: Jual Produk Olahan" : "Kembali ke Katalog"}</span>
          </button>
        )}
      </div>

      {notice && (
        <div
          role={notice.type === "err" ? "alert" : "status"}
          className={
            notice.type === "ok"
              ? "flex items-center gap-2 rounded-xl border border-[#1D5C53] bg-[#E6F2EF] p-4 text-sm font-medium text-[#1D5C53]"
              : "flex items-center gap-2 rounded-xl border border-[#B91C1C] bg-[#FEF2F2] p-4 text-sm font-medium text-[#B91C1C]"
          }
        >
          {notice.type === "ok" ? (
            <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      {mode === "sell" && canSell ? (
        <form onSubmit={submitProduct} className="mx-auto max-w-2xl space-y-4 rounded-2xl border border-[#D1DDD9] bg-[#FFFFFF] p-6">
          <h2 className="text-xl font-extrabold text-[#1B2A28]">Tambah Produk Hasil Olahan Sampah (Seller)</h2>
          <div>
            <label htmlFor="prod-title" className="mb-1 block text-sm font-medium">Nama Produk</label>
            <input id="prod-title" required value={title} onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Kompos Organik Halus 10 kg"
              className="min-h-[48px] w-full rounded-lg border border-[#D1DDD9] px-3.5 text-base" />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="prod-cat" className="mb-1 block text-sm font-medium">Kategori</label>
              <select id="prod-cat" value={newCat} onChange={(e) => setNewCat(e.target.value)}
                className="min-h-[48px] w-full rounded-lg border border-[#D1DDD9] px-3 text-base">
                {CATEGORIES.slice(1).map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="prod-price" className="mb-1 block text-sm font-medium">Harga (Rp)</label>
              <input id="prod-price" type="number" min="500" required value={priceIdr} onChange={(e) => setPriceIdr(e.target.value)}
                className="min-h-[48px] w-full rounded-lg border border-[#D1DDD9] px-3 text-base tabular-nums" />
            </div>
            <div>
              <label htmlFor="prod-stock" className="mb-1 block text-sm font-medium">Stok &amp; Satuan</label>
              <div className="flex gap-1.5">
                <input id="prod-stock" type="number" min="1" required value={stock} onChange={(e) => setStock(e.target.value)}
                  className="min-h-[48px] w-24 rounded-lg border border-[#D1DDD9] px-2.5 text-base tabular-nums" />
                <input aria-label="Satuan" required value={unit} onChange={(e) => setUnit(e.target.value)}
                  className="min-h-[48px] flex-1 rounded-lg border border-[#D1DDD9] px-2.5 text-base" />
              </div>
            </div>
          </div>
          <div>
            <label htmlFor="prod-desc" className="mb-1 block text-sm font-medium">Deskripsi Produk</label>
            <textarea id="prod-desc" rows={3} required minLength={10} value={description} onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-[#D1DDD9] p-3 text-base" />
          </div>
          <MorphButton
            type="submit"
            state={productSubmitting ? "loading" : "idle"}
            idleLabel="Terbitkan Produk ke Marketplace"
            loadingLabel="Menerbitkan..."
            className="w-full"
          />
        </form>
      ) : visible.length === 0 ? (
        <div className="rounded-xl border border-[#D1DDD9] bg-[#FFFFFF] p-10 text-center">
          <p className="text-sm font-medium text-[#4B5E5B]">
            Belum ada produk tersedia pada kategori <strong className="text-[#1B2A28]">{category}</strong>.
          </p>
          <button
            type="button"
            onClick={() => setCategory("Semua")}
            className="mt-4 inline-flex min-h-[44px] items-center rounded-lg border border-[#1D5C53] px-4 py-2 text-xs font-bold text-[#1D5C53] transition-colors hover:bg-[#E6F2EF]"
          >
            Tampilkan Semua Kategori
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {visible.map((p) => (
            <motion.article
              layout
              key={p.id}
              transition={{ type: "spring", stiffness: 380, damping: 32 }}
              className="civic-card flex flex-col rounded-xl p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-md bg-[#E6F2EF] px-2.5 py-0.5 text-xs font-semibold text-[#1D5C53]">
                  {p.category}
                </span>
                <DataSourceBadge source={p.dataSource} />
              </div>
              <h2 className="mt-3 text-base font-bold leading-snug text-[#1B2A28]">
                <Link
                  href={`/marketplace/${p.slug}`}
                  className="inline-flex items-start gap-1 transition-colors hover:text-[#1D5C53]"
                >
                  <span>{p.title}</span>
                  <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-[#1D5C53]" aria-hidden="true" />
                </Link>
              </h2>
              <p className="mt-1.5 flex-1 text-sm leading-relaxed text-[#4B5E5B]">{p.description}</p>
              <div className="mt-4 border-t border-[#D1DDD9] pt-3">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-lg font-extrabold tabular-nums text-[#1D5C53]">
                    {formatRp(p.priceIdr)}{" "}
                    <span className="text-xs font-normal text-[#4B5E5B]">/ {p.unit}</span>
                  </span>
                  <span className="text-xs font-medium tabular-nums text-[#4B5E5B]">
                    Stok: {p.stock}
                  </span>
                </div>
                <div className="mt-1 text-xs text-[#4B5E5B]">Penjual: {p.tpsName ?? p.sellerName}</div>
                <div className="mt-3">
                  {userRole ? (
                    <button
                      type="button"
                      disabled={p.stock <= 0}
                      onClick={() => openBuyModal(p)}
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg bg-[#D97706] px-4 py-2 text-sm font-bold text-[#FFFFFF] transition-colors hover:bg-[#B45309] disabled:opacity-50"
                    >
                      <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                      <span>{p.stock > 0 ? "Beli Sekarang" : "Stok Habis"}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openLogin("/marketplace")}
                      className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg border border-[#1D5C53] px-4 py-2 text-sm font-semibold text-[#1D5C53] transition-colors duration-150 hover:bg-[#E6F2EF]"
                    >
                      Masuk untuk Membeli
                    </button>
                  )}
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}

      {/* Native <dialog> Modal Pembelian */}
      <dialog
        ref={dialogRef}
        aria-labelledby="order-dialog-title"
        onPointerDown={(e) => {
          pressedOutsideRef.current = isPointerOutside(e);
        }}
        onPointerUp={(e) => {
          if (pressedOutsideRef.current && isPointerOutside(e)) {
            dialogRef.current?.close();
          }
          pressedOutsideRef.current = false;
        }}
        className="m-auto w-[calc(100%-1.5rem)] max-w-md rounded-2xl border border-[#D1DDD9] bg-[#FFFFFF] p-6 text-[#1B2A28] shadow-xl"
      >
        {selectedProduct && (
          <form onSubmit={submitOrder} className="space-y-4">
            <div className="flex items-start justify-between gap-2">
              <h2 id="order-dialog-title" className="text-lg font-extrabold">{selectedProduct.title}</h2>
              <button
                type="button"
                aria-label="Tutup dialog"
                onClick={() => dialogRef.current?.close()}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-[#E6F2EF]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="text-xs text-[#4B5E5B]">
              Harga satuan: <strong className="tabular-nums">{formatRp(selectedProduct.priceIdr)}</strong> / {selectedProduct.unit} · Stok: <span className="tabular-nums">{selectedProduct.stock}</span>
            </p>
            <div>
              <label htmlFor="order-qty" className="mb-1 block text-sm font-medium">Jumlah ({selectedProduct.unit})</label>
              <input
                id="order-qty"
                type="number"
                min="1"
                max={selectedProduct.stock}
                required
                value={orderQty}
                onChange={(e) => setOrderQty(e.target.value)}
                className="min-h-[48px] w-full rounded-lg border border-[#D1DDD9] px-3 text-base tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="order-note" className="mb-1 block text-sm font-medium">Catatan Pengambilan / Alamat</label>
              <input
                id="order-note"
                type="text"
                placeholder="Misal: Ambil langsung di TPS besok pagi"
                value={shippingNote}
                onChange={(e) => setShippingNote(e.target.value)}
                className="min-h-[48px] w-full rounded-lg border border-[#D1DDD9] px-3 text-base"
              />
            </div>
            <div className="rounded-lg bg-[#E6F2EF] p-3 text-sm font-bold tabular-nums text-[#1D5C53]">
              Total: {formatRp(selectedProduct.priceIdr * Math.max(1, Number(orderQty) || 1))}
            </div>
            <MorphButton
              type="submit"
              state={orderSubmitting ? "loading" : "idle"}
              idleLabel="Konfirmasi Pesanan"
              loadingLabel="Memproses Pesanan..."
              className="w-full"
            />
          </form>
        )}
      </dialog>
    </div>
  );
}
