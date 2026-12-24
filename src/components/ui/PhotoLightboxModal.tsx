"use client";

import { useEffect, useRef } from "react";
import { X, Clock } from "lucide-react";

export interface PhotoLightboxData {
  src: string;
  title: string;
  badge?: string;
  badgeTone?: "default" | "process" | "done";
  meta?: string;
  note?: string | null;
}

export function PhotoLightboxModal({
  photo,
  onClose,
}: {
  photo: PhotoLightboxData | null;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (photo && !dialog.open) {
      dialog.showModal();
    } else if (!photo && dialog.open) {
      dialog.close();
    }
  }, [photo]);

  const badgeClass =
    photo?.badgeTone === "done"
      ? "bg-[#E6F2EF] text-[#1D5C53]"
      : photo?.badgeTone === "process"
        ? "bg-[#FEF3C7] text-[#B45309]"
        : "bg-[#F1F5F4] text-[#1B2A28]";

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="m-auto w-[min(640px,calc(100vw-2rem))] max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl border border-[#D1DDD9] bg-white p-0 shadow-2xl backdrop:bg-[#1B2A28]/60 backdrop:backdrop-blur-xs"
    >
      {photo && (
        <div className="space-y-3 p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                {photo.badge && (
                  <span className={`inline-flex rounded-md px-2 py-0.5 text-[11px] font-bold ${badgeClass}`}>
                    {photo.badge}
                  </span>
                )}
                {photo.meta && (
                  <span className="inline-flex items-center gap-1 text-xs text-[#4B5E5B]">
                    <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    {photo.meta}
                  </span>
                )}
              </div>
              <h3 className="text-base font-extrabold text-[#1B2A28]">{photo.title}</h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup foto"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#D1DDD9] bg-white text-[#4B5E5B] transition-colors hover:bg-[#E6F2EF] hover:text-[#1B2A28]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#D1DDD9] bg-[#F9FBF9]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo.src}
              alt={photo.title}
              className="max-h-[60dvh] w-full object-contain"
            />
          </div>

          {photo.note && (
            <div className="rounded-xl border border-[#D1DDD9] bg-[#F9FBF9] px-3.5 py-2.5">
              <p className="text-[11px] font-bold text-[#4B5E5B]">Catatan</p>
              <p className="mt-0.5 whitespace-pre-wrap text-sm leading-relaxed text-[#1B2A28]">
                {photo.note}
              </p>
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}
