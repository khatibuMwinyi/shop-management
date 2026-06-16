"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { products, categories, inventoryTransactions, auditLogs } from "@/db/schema";
import { requireUser } from "@/lib/auth";

const schema = z.object({
  name: z.string().min(1).max(200),
  categoryId: z.coerce.number().int().positive().optional(),
  barcode: z.string().max(64).optional(),
  costPrice: z.coerce.number().min(0),
  sellPrice: z.coerce.number().min(0),
  stockQty: z.coerce.number().int().min(0),
  reorderLevel: z.coerce.number().int().min(0),
});

export type ActionResult = { ok: boolean; error?: string };

async function generateSku(categoryId?: number): Promise<string> {
  let prefix = "GEN";
  if (categoryId) {
    const [cat] = await db
      .select({ name: categories.name })
      .from(categories)
      .where(eq(categories.id, categoryId))
      .limit(1);
    if (cat) {
      prefix = cat.name
        .replace(/[^a-zA-Z0-9]/g, "")
        .slice(0, 3)
        .toUpperCase();
      if (!prefix) prefix = "GEN";
    }
  }
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).substring(2, 4).toUpperCase();
  return `${prefix}-${ts}${rand}`;
}

export async function createProduct(formData: FormData): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = schema.safeParse({
    name: formData.get("name"),
    categoryId: formData.get("categoryId") || undefined,
    barcode: formData.get("barcode") || undefined,
    costPrice: formData.get("costPrice"),
    sellPrice: formData.get("sellPrice"),
    stockQty: formData.get("stockQty"),
    reorderLevel: formData.get("reorderLevel"),
  });
  if (!parsed.success) return { ok: false, error: "Check the form values." };
  const d = parsed.data;
  const sku = await generateSku(d.categoryId);

  try {
    await db.transaction(async (tx) => {
      const [p] = await tx
        .insert(products)
        .values({
          sku,
          name: d.name,
          categoryId: d.categoryId ?? null,
          barcode: d.barcode ?? null,
          costPrice: d.costPrice.toFixed(2),
          sellPrice: d.sellPrice.toFixed(2),
          stockQty: d.stockQty,
          reorderLevel: d.reorderLevel,
        })
        .returning();

      if (d.stockQty > 0) {
        await tx.insert(inventoryTransactions).values({
          productId: p.id,
          type: "adjustment",
          qtyChange: d.stockQty,
          reason: "Initial stock",
          createdBy: user.sub,
        });
      }

      await tx.insert(auditLogs).values({
        userId: user.sub,
        action: "product.create",
        entity: "product",
        entityId: p.id,
        meta: { sku, name: d.name },
      });
    });
  } catch (e) {
    const msg = String(e);
    if (msg.includes("unique") || msg.includes("duplicate"))
      return { ok: false, error: "SKU already exists." };
    return { ok: false, error: "Could not create product." };
  }

  revalidatePath("/products");
  return { ok: true };
}
