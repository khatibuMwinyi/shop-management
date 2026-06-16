"use client";

import { Minus, Plus, X } from "lucide-react";
import { money } from "@/lib/format";
import type { CartLine } from "../types";

type Props = {
  line: CartLine;
  onSetQty: (productId: string, qty: number) => void;
  onRemove: (productId: string) => void;
};

export function CartItem({ line, onSetQty, onRemove }: Props) {
  return (
    <div className="neu-raised-sm flex flex-wrap items-center gap-2.5 rounded-lg p-3">
      <div className="min-w-0 basis-full sm:basis-auto sm:flex-1">
        <p className="truncate text-sm font-semibold text-on-surface">{line.product.name}</p>
        <p className="mt-0.5 font-mono text-xs text-on-surface-variant">
          {money(line.product.price)} ea
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <div className="flex items-center gap-1">
          <button
            onClick={() => onSetQty(line.product.id, line.qty - 1)}
            className="neu-btn flex h-7 w-7 items-center justify-center rounded-md"
            aria-label="Decrease quantity"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="w-6 text-center font-mono text-sm font-semibold">{line.qty}</span>
          <button
            onClick={() => onSetQty(line.product.id, line.qty + 1)}
            className="neu-btn flex h-7 w-7 items-center justify-center rounded-md"
            aria-label="Increase quantity"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        <span className="shrink-0 whitespace-nowrap text-right font-mono text-[13px] font-semibold sm:text-sm">
          {money(line.product.price * line.qty)}
        </span>

        <button
          onClick={() => onRemove(line.product.id)}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-on-surface-variant transition hover:bg-danger-container hover:text-danger"
          aria-label="Remove item"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
