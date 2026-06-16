"use client";

import { Check } from "lucide-react";
import { money } from "@/lib/format";
import type { PaymentMethod } from "../types";
import { PaymentSelector } from "./PaymentSelector";

type Props = {
  subtotal: number;
  taxable: number;
  discount: number;
  paymentMethod: PaymentMethod;
  cartEmpty: boolean;
  pending: boolean;
  statusMsg: { kind: "ok" | "err"; text: string } | null;
  onDiscountChange: (value: number) => void;
  onPaymentChange: (method: PaymentMethod) => void;
  onComplete: () => void;
};

export function CheckoutFooter({
  subtotal,
  taxable,
  discount,
  paymentMethod,
  cartEmpty,
  pending,
  statusMsg,
  onDiscountChange,
  onPaymentChange,
  onComplete,
}: Props) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between text-sm">
        <span className="text-on-surface-variant">Subtotal</span>
        <span className="font-mono font-semibold">{money(subtotal)}</span>
      </div>

      <label className="flex items-center justify-between gap-2 text-sm">
        <span className="text-on-surface-variant">Discount</span>
        <input
          type="number"
          min={0}
          value={discount || ""}
          onChange={(e) => onDiscountChange(Math.max(Number(e.target.value) || 0, 0))}
          placeholder="0"
          className="neu-inset w-24 rounded-md px-3 py-1 text-right font-mono outline-none"
        />
      </label>

      <div className="h-px bg-outline-variant/40" />

      <div className="flex items-center justify-between">
        <span className="font-semibold">Total (pre-tax)</span>
        <span className="font-mono text-xl font-bold text-primary">{money(taxable)}</span>
      </div>

      <PaymentSelector value={paymentMethod} onChange={onPaymentChange} />

      {statusMsg ? (
        <p
          className={`neu-inset rounded-lg px-4 py-2 text-center text-sm font-medium ${
            statusMsg.kind === "ok"
              ? "bg-success-container text-on-success-container"
              : "bg-danger-container text-on-danger-container"
          }`}
        >
          {statusMsg.text}
        </p>
      ) : null}

      <button
        onClick={onComplete}
        disabled={pending || cartEmpty}
        className="neu-btn-primary flex h-14 items-center justify-center gap-2 rounded-xl text-base font-bold disabled:opacity-50"
      >
        <Check className="h-5 w-5" />
        {pending ? "Processing…" : "Complete Sale"}
      </button>
    </div>
  );
}
