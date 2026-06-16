"use client";

import { money } from "@/lib/format";
import type { POSProduct } from "../types";

type Props = {
  product: POSProduct;
  qtyInCart: number;
  onAdd: (product: POSProduct) => void;
};

export function ProductCard({ product, qtyInCart, onAdd }: Props) {
  const outOfStock = product.stockQty <= 0;
  const lowStock = !outOfStock && product.stockQty <= 5;

  return (
    <button
      onClick={() => onAdd(product)}
      disabled={outOfStock}
      className="group relative flex flex-col items-start gap-1.5 rounded-2xl border border-transparent bg-surface-container-low p-4 text-left transition hover:-translate-y-0.5 hover:shadow-[0_4px_14px_rgba(0,0,0,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-none"
    >
      {qtyInCart > 0 ? (
        <span className="absolute -right-2 -top-2 z-10 flex min-w-[22px] items-center justify-center rounded-full bg-primary px-1.5 py-0.5 text-[11px] font-bold text-on-primary shadow-[0_2px_6px_rgba(9,132,227,0.35)]">
          {qtyInCart}
        </span>
      ) : null}

      <div className="flex h-14 w-full items-center justify-center rounded-lg bg-surface-container-highest">
        <span className="font-mono text-[10px] text-on-surface-variant/50" />
      </div>

      <span className="font-mono text-[11px] text-on-surface-variant">{product.sku}</span>

      <span className="line-clamp-2 text-sm font-semibold leading-tight text-on-surface">
        {product.name}
      </span>

      <div className="mt-auto flex w-full flex-wrap items-baseline justify-between gap-x-2 gap-y-1 pt-1">
        <span className="shrink-0 font-mono text-[15px] font-bold text-primary sm:text-[17px]">{money(product.price)}</span>
        {outOfStock ? (
          <span className="max-w-[55%] min-w-0 truncate rounded-full bg-danger-container px-2 py-0.5 text-[11px] font-medium text-danger">
            Out
          </span>
        ) : lowStock ? (
          <span className="max-w-[55%] min-w-0 truncate rounded-full bg-warning-container px-2 py-0.5 text-[11px] font-medium text-warning">
            {product.stockQty} left
          </span>
        ) : (
          <span className="max-w-[55%] min-w-0 truncate text-[11px] text-on-surface-variant">{product.stockQty} in stock</span>
        )}
      </div>
    </button>
  );
}
