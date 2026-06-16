"use server";

import { eq, inArray, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import {
  products,
  sales,
  saleItems,
  inventoryTransactions,
  auditLogs,
  settings,
} from "@/db/schema";
import { requireUser } from "@/lib/auth";

const checkoutSchema = z.object({
  paymentMethod: z.enum(["cash", "card", "mobile", "other"]),
  discount: z.number().min(0).default(0),
  items: z
    .array(z.object({ productId: z.string().uuid(), qty: z.number().int().positive() }))
    .min(1),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type CheckoutResult =
  | { ok: true; receiptNo: string; total: number }
  | { ok: false; error: string };

export async function checkout(input: CheckoutInput): Promise<CheckoutResult> {
  const user = await requireUser();
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid cart." };
  const { items, paymentMethod, discount } = parsed.data;

  const ids = items.map((i) => i.productId);
  const rows = await db.select().from(products).where(inArray(products.id, ids));
  const byId = new Map(rows.map((r) => [r.id, r]));

  // Validate stock + compute totals server-side.
  let subtotal = 0;
  for (const item of items) {
    const p = byId.get(item.productId);
    if (!p) return { ok: false, error: "A product is no longer available." };
    if (p.stockQty < item.qty)
      return { ok: false, error: `Insufficient stock for ${p.name}.` };
    subtotal += Number(p.sellPrice) * item.qty;
  }

  const [cfg] = await db.select().from(settings).where(eq(settings.id, 1)).limit(1);
  const taxRate = cfg ? Number(cfg.taxRate) : 0;
  const taxable = Math.max(subtotal - discount, 0);
  const tax = +(taxable * (taxRate / 100)).toFixed(2);
  const total = +(taxable + tax).toFixed(2);
  const receiptNo = `R-${Date.now()}`;

  await db.transaction(async (tx) => {
    const [sale] = await tx
      .insert(sales)
      .values({
        receiptNo,
        subtotal: subtotal.toFixed(2),
        discount: discount.toFixed(2),
        tax: tax.toFixed(2),
        total: total.toFixed(2),
        paymentMethod,
        createdBy: user.sub,
      })
      .returning();

    for (const item of items) {
      const p = byId.get(item.productId)!;
      const lineTotal = +(Number(p.sellPrice) * item.qty).toFixed(2);

      await tx.insert(saleItems).values({
        saleId: sale.id,
        productId: p.id,
        name: p.name,
        qty: item.qty,
        unitPrice: p.sellPrice,
        lineTotal: lineTotal.toFixed(2),
      });

      await tx
        .update(products)
        .set({ stockQty: sql`${products.stockQty} - ${item.qty}` })
        .where(eq(products.id, p.id));

      await tx.insert(inventoryTransactions).values({
        productId: p.id,
        type: "sale",
        qtyChange: -item.qty,
        reason: "POS sale",
        ref: receiptNo,
        createdBy: user.sub,
      });
    }

    await tx.insert(auditLogs).values({
      userId: user.sub,
      action: "sale.create",
      entity: "sale",
      entityId: sale.id,
      meta: { receiptNo, total, items: items.length },
    });
  });

  return { ok: true, receiptNo, total };
}
