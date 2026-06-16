"use client";

import { Check, Printer } from "lucide-react";
import { money } from "@/lib/format";
import type { CartLine, PaymentMethod } from "../types";

type Props = {
  open: boolean;
  receiptNo: string;
  lines: CartLine[];
  subtotal: number;
  discount: number;
  taxable: number;
  tax: number;
  total: number;
  paymentMethod: PaymentMethod;
  onClose: () => void;
  onPrint: () => void;
};

export function SaleReceipt({
  open,
  receiptNo,
  lines,
  subtotal,
  discount,
  taxable,
  tax,
  total,
  paymentMethod,
  onClose,
  onPrint,
}: Props) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="neu-raised mx-4 w-full max-w-[400px] max-h-[90vh] overflow-y-auto rounded-2xl p-7 animate-[slide-up_0.25s_ease] no-scrollbar"
        role="dialog"
        aria-modal="true"
        aria-label="Sale receipt"
      >
        <div className="mb-5 flex items-start justify-between">
          <div>
            <h2 className="text-xl font-semibold">Sale Complete</h2>
            <p className="mt-0.5 font-mono text-xs text-on-surface-variant">{receiptNo}</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-success-container px-3 py-1.5 text-xs font-semibold text-on-success-container">
            <Check className="h-3.5 w-3.5" />
            Paid
          </span>
        </div>

        <hr className="border-t border-dashed border-outline-variant" />

        <div className="my-4 flex flex-col gap-1.5">
          {lines.map((l) => (
            <div key={l.product.id} className="flex justify-between text-sm">
              <span className="text-on-surface-variant">
                {l.product.name} &times; {l.qty}
              </span>
              <span className="font-mono font-semibold">
                {money(l.product.price * l.qty)}
              </span>
            </div>
          ))}
        </div>

        <hr className="border-t border-dashed border-outline-variant" />

        <div className="mt-4 flex flex-col gap-1.5">
          <div className="flex justify-between text-sm">
            <span className="text-on-surface-variant">Subtotal</span>
            <span className="font-mono font-semibold">{money(subtotal)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-on-surface-variant">Discount</span>
            <span className="font-mono font-semibold">-{money(discount)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-on-surface-variant">Tax</span>
            <span className="font-mono font-semibold">{money(tax)}</span>
          </div>
        </div>

        <hr className="my-4 border-t border-dashed border-outline-variant" />

        <div className="flex items-center justify-between">
          <span className="text-lg font-bold">TOTAL</span>
          <span className="font-mono text-xl font-bold text-primary">{money(total)}</span>
        </div>

        <div className="mt-2 flex justify-between text-xs text-on-surface-variant">
          <span>{paymentMethod.charAt(0).toUpperCase() + paymentMethod.slice(1)}</span>
          <span>{new Date().toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
        </div>

        <div className="mt-6 flex gap-2">
          <button
            onClick={onPrint}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-surface-base px-4 py-3 text-sm font-semibold text-on-surface transition hover:shadow-[0_0_0_1px_var(--outline-variant)]"
          >
            <Printer className="h-4 w-4" />
            Print Receipt
          </button>
          <button
            onClick={onClose}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-on-primary transition hover:brightness-110"
          >
            New Sale
          </button>
        </div>
      </div>
    </div>
  );
}
