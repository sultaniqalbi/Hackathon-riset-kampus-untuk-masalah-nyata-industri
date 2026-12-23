"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Role } from "@prisma/client";
import { CheckCircle2, AlertCircle, UserCog } from "lucide-react";
import { formatUserCode } from "@/components/ui/DataSourceTag";
import { MorphButton } from "@/components/motion/Primitives";

const ROLE_LABEL: Record<Role, string> = {
  WARGA: "Warga",
  ADMIN_TPS: "Admin TPS",
  PEMANTAU: "Admin TPA / Pemerintah",
  SUPER_ADMIN: "Super Admin",
};

export function AccountProfileClient({
  initialName,
  email,
  role,
  userNumber,
  hasPassword,
  assignedTpsLabel,
}: {
  initialName: string;
  email: string;
  role: Role;
  userNumber: number;
  hasPassword: boolean;
  assignedTpsLabel: string | null;
}) {
  const router = useRouter();
  const { update } = useSession();

  const [name, setName] = useState(initialName);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setNotice(null);

    try {
      const res = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          currentPassword: currentPassword || undefined,
          newPassword: newPassword || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNotice({ ok: false, text: data.error || "Gagal memperbarui akun." });
        return;
      }
      await update({ name: data.user?.name || name.trim() });
      router.refresh();
      setCurrentPassword("");
      setNewPassword("");
      setNotice({ ok: true, text: "Perubahan akun berhasil disimpan." });
    } catch {
      setNotice({ ok: false, text: "Tidak dapat terhubung ke server." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-xl border border-[#D1DDD9] bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D1DDD9] pb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#E6F2EF] text-[#1D5C53]">
            <UserCog className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-bold text-[#1B2A28]">{ROLE_LABEL[role]}</p>
            <p className="font-mono text-xs text-[#4B5E5B]">ID Akun: {formatUserCode(userNumber)}</p>
          </div>
        </div>
        {assignedTpsLabel && (
          <span className="rounded-md border border-[#1D5C53]/25 bg-[#E6F2EF] px-2.5 py-1 text-xs font-semibold text-[#1D5C53]">
            {assignedTpsLabel}
          </span>
        )}
      </div>

      {notice && (
        <div
          role={notice.ok ? "status" : "alert"}
          className={
            notice.ok
              ? "flex items-center gap-2 rounded-lg border border-[#1D5C53] bg-[#E6F2EF] p-3.5 text-sm font-medium text-[#1D5C53]"
              : "flex items-center gap-2 rounded-lg border border-[#B91C1C] bg-[#FEF2F2] p-3.5 text-sm font-medium text-[#B91C1C]"
          }
        >
          {notice.ok ? (
            <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      <div>
        <label htmlFor="acc-email" className="mb-1.5 block text-sm font-bold text-[#1B2A28]">
          Email Terdaftar
        </label>
        <input
          id="acc-email"
          type="email"
          value={email}
          disabled
          className="min-h-[48px] w-full rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] px-3.5 text-sm text-[#4B5E5B]"
        />
      </div>

      <div>
        <label htmlFor="acc-name" className="mb-1.5 block text-sm font-bold text-[#1B2A28]">
          Nama Lengkap <span className="text-[#B91C1C]">*</span>
        </label>
        <input
          id="acc-name"
          type="text"
          required
          minLength={2}
          maxLength={100}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="min-h-[48px] w-full rounded-lg border border-[#D1DDD9] bg-white px-3.5 text-base text-[#1B2A28]"
        />
      </div>

      <div className="space-y-4 border-t border-[#D1DDD9] pt-4">
        <p className="text-xs font-semibold text-[#4B5E5B]">
          Ubah Kata Sandi (kosongkan jika tidak ingin mengganti kata sandi)
        </p>

        {hasPassword && (
          <div>
            <label htmlFor="acc-curr-pass" className="mb-1.5 block text-sm font-medium text-[#1B2A28]">
              Kata Sandi Saat Ini
            </label>
            <input
              id="acc-curr-pass"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="min-h-[48px] w-full rounded-lg border border-[#D1DDD9] bg-white px-3.5 text-base text-[#1B2A28]"
            />
          </div>
        )}

        <div>
          <label htmlFor="acc-new-pass" className="mb-1.5 block text-sm font-medium text-[#1B2A28]">
            Kata Sandi Baru (minimal 8 karakter)
          </label>
          <input
            id="acc-new-pass"
            type="password"
            minLength={8}
            maxLength={128}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="min-h-[48px] w-full rounded-lg border border-[#D1DDD9] bg-white px-3.5 text-base text-[#1B2A28]"
          />
        </div>
      </div>

      <MorphButton
        type="submit"
        state={saving ? "loading" : "idle"}
        idleLabel="Simpan Perubahan Akun"
        loadingLabel="Menyimpan..."
        className="w-full"
      />
    </form>
  );
}
