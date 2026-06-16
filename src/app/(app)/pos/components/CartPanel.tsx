"use client";

import { Pause, RotateCcw } from "lucide-react";
import { CardHeader } from "@/components/ui";
import type { CartLine, PaymentMethod } from "../types";
import { CartItem } from "./CartItem";
import { CheckoutFooter } from "./CheckoutFooter";

type Props = {
  lines: CartLine[];
  discount: number;
  subtotal: number;
  taxable: number;
  paymentMethod: PaymentMethod;
  pending: boolean;
  statusMsg: { kind: "ok" | "err"; text: string } | null;
  onSetQty: (productId: string, qty: number) => void;
  onRemove: (productId: string) => void;
  onDiscountChange: (value: number) => void;
  onPaymentChange: (method: PaymentMethod) => void;
  onComplete: () => void;
  onHold: () => void;
  onRecall: () => void;
};

export function CartPanel({
  lines,
  discount,
  subtotal,
  taxable,
  paymentMethod,
  pending,
  statusMsg,
  onSetQty,
  onRemove,
  onDiscountChange,
  onPaymentChange,
  onComplete,
  onHold,
  onRecall,
}: Props) {
  const cartEmpty = lines.length === 0;

  return (
    <div className="neu-raised flex min-h-0 flex-col rounded-2xl p-5">
      <CardHeader
        eyebrow="Checkout"
        title="Current Sale"
        action={
          <span className="font-mono text-xs text-on-surface-variant">
            {lines.length} item{lines.length !== 1 ? "s" : ""}
          </span>
        }
      />

      <div className="neu-inset no-scrollbar mb-4 flex-1 overflow-y-auto rounded-xl p-3">
        {cartEmpty ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 text-on-surface-variant">
            <span className="text-3xl opacity-30">&#x1F6D2;</span>
            <p className="text-sm">Cart is empty</p>
            <p className="text-xs opacity-60">Tap a product to add it</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {lines.map((l) => (
              <CartItem key={l.product.id} line={l} onSetQty={onSetQty} onRemove={onRemove} />
            ))}
          </div>
        )}
      </div>

      <CheckoutFooter
        subtotal={subtotal}
        taxable={taxable}
        discount={discount}
        paymentMethod={paymentMethod}
        cartEmpty={cartEmpty}
        pending={pending}
        statusMsg={statusMsg}
        onDiscountChange={onDiscountChange}
        onPaymentChange={onPaymentChange}
        onComplete={onComplete}
      />

      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          onClick={onHold}
          disabled={cartEmpty}
          className="flex items-center justify-center gap-1.5 rounded-lg bg-surface-container px-3 py-2 text-xs font-semibold text-on-surface-variant transition hover:bg-surface-container-high hover:text-on-surface disabled:opacity-40"
        >
          <Pause className="h-3.5 w-3.5" />
          Hold
          <span className="font-mono text-[10px] opacity-60">F5</span>
        </button>
        <button
          onClick={onRecall}
          className="flex items-center justify-center gap-1.5 rounded-lg bg-surface-container px-3 py-2 text-xs font-semibold text-on-surface-variant transition hover:bg-surface-container-high hover:text-on-surface"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Recall
          <span className="font-mono text-[10px] opacity-60">F6</span>
        </button>
      </div>
    </div>
  );
}
