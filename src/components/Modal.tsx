"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";

export function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-on-surface/30 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="neu-raised relative z-10 mx-4 w-full max-h-[85vh] overflow-y-auto rounded-2xl bg-surface-base p-6 sm:mx-auto sm:max-w-lg no-scrollbar">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-on-surface">{title}</h2>
          <button
            onClick={onClose}
            className="neu-btn flex h-9 w-9 items-center justify-center rounded-lg text-on-surface-variant"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="flex flex-col gap-2">
      <span className="label-caps text-on-surface-variant">{label}</span>
      {children}
    </label>
  );
}

export const inputCls =
  "neu-inset h-11 rounded-lg px-4 text-sm text-on-surface outline-none placeholder:text-on-surface-variant w-full";
export const selectCls = inputCls;
