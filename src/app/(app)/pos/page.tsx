import { eq, asc } from "drizzle-orm";
import { db } from "@/db";
import { products, categories, settings } from "@/db/schema";
import type { POSProduct } from "./types";
import { POSClient } from "./POSClient";

export const dynamic = "force-dynamic";

export default async function POSPage() {
  const [rows, cats, cfg] = await Promise.all([
    db
      .select()
      .from(products)
      .where(eq(products.active, true))
      .orderBy(asc(products.name)),
    db.select().from(categories).orderBy(asc(categories.name)),
    db.query.settings.findFirst(),
  ]);

  const catMap = new Map(cats.map((c) => [c.id, c.name]));
  const items: POSProduct[] = rows.map((p) => ({
    id: p.id,
    sku: p.sku,
    name: p.name,
    price: Number(p.sellPrice),
    stockQty: p.stockQty,
    categoryId: p.categoryId,
    categoryName: p.categoryId ? catMap.get(p.categoryId) ?? null : null,
  }));

  return (
    <POSClient
      products={items}
      categories={cats}
      taxRate={cfg ? Number(cfg.taxRate) : 0}
    />
  );
}
