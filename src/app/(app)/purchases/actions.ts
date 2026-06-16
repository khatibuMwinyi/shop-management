"use server";

import { revalidatePath } from "next/cache";
import { eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import {
  purchases,
  purchaseItems,
  products,
  suppliers,
  inventoryTransactions,
  auditLogs,
} from "@/db/schema";
import { requireUser } from "@/lib/auth";

const schema = z.object({
  supplierId: z.string().uuid().optional(),
  newSupplier: z.string().max(160).optional(),
  receive: z.boolean().default(true),
  items: z
    .array(
      z.object({
        productId: z.string().uuid(),
        qty: z.coerce.number().int().positive(),
        unitCost: z.coerce.number().min(0),
      })
    )
    .min(1),
});

export type ActionResult = { ok: boolean; error?: string; ref?: string };

export async function createPurchase(raw: unknown): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Add at least one line item." };
  const d = parsed.data;

  const total = d.items.reduce((s, i) => s + i.qty * i.unitCost, 0);
  const ref = `P-${Date.now()}`;
  const status = d.receive ? "received" : "draft";

  try {
    await db.transaction(async (tx) => {
      let supplierId = d.supplierId ?? null;
      if (!supplierId && d.newSupplier?.trim()) {
        const [s] = await tx
          .insert(suppliers)
          .values({ name: d.newSupplier.trim() })
          .returning();
        supplierId = s.id;
      }

      const [po] = await tx
        .insert(purchases)
        .values({
          ref,
          supplierId,
          total: total.toFixed(2),
          status,
          createdBy: user.sub,
        })
        .returning();

      for (const item of d.items) {
        await tx.insert(purchaseItems).values({
          purchaseId: po.id,
          productId: item.productId,
          qty: item.qty,
          unitCost: item.unitCost.toFixed(2),
        });

        if (d.receive) {
          await tx
            .update(products)
            .set({ stockQty: sql`${products.stockQty} + ${item.qty}` })
            .where(eq(products.id, item.productId));

          await tx.insert(inventoryTransactions).values({
            productId: item.productId,
            type: "purchase",
            qtyChange: item.qty,
            reason: "Purchase received",
            ref,
            createdBy: user.sub,
          });
        }
      }

      await tx.insert(auditLogs).values({
        userId: user.sub,
        action: "purchase.create",
        entity: "purchase",
        entityId: po.id,
        meta: { ref, total, status, lines: d.items.length },
      });
    });
  } catch {
    return { ok: false, error: "Could not record purchase." };
  }

  revalidatePath("/purchases");
  revalidatePath("/inventory");
  revalidatePath("/products");
  return { ok: true, ref };
}
