"use client";

import { useMemo } from "react";
import type { POSProduct } from "../types";
import { ProductCard } from "./ProductCard";

type Props = {
  products: POSProduct[];
  cartMap: Map<string, number>;
  activeCategory: string | null;
  onAdd: (product: POSProduct) => void;
};

export function ProductGrid({ products, cartMap, activeCategory, onAdd }: Props) {
  const filtered = useMemo(() => {
    if (!activeCategory) return products;
    return products.filter((p) => String(p.categoryId) === activeCategory);
  }, [products, activeCategory]);

  if (filtered.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <p className="text-sm text-on-surface-variant">No products in this category.</p>
      </div>
    );
  }

  return (
    <div className="grid flex-1 grid-cols-2 gap-3 overflow-y-auto pt-3 pr-1 sm:grid-cols-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 content-start no-scrollbar">
      {filtered.map((p) => (
        <ProductCard key={p.id} product={p} qtyInCart={cartMap.get(p.id) ?? 0} onAdd={onAdd} />
      ))}
    </div>
  );
}
