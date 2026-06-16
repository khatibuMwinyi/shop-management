"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { settings, auditLogs } from "@/db/schema";
import { requireOwner } from "@/lib/auth";

const schema = z.object({
  shopName: z.string().min(1).max(160),
  currency: z.string().min(1).max(8),
  taxRate: z.coerce.number().min(0).max(100),
});

export async function saveSettings(formData: FormData) {
  const user = await requireOwner();
  const data = schema.parse({
    shopName: formData.get("shopName"),
    currency: formData.get("currency"),
    taxRate: formData.get("taxRate"),
  });

  await db
    .insert(settings)
    .values({
      id: 1,
      shopName: data.shopName,
      currency: data.currency.toUpperCase(),
      taxRate: data.taxRate.toFixed(2),
    })
    .onConflictDoUpdate({
      target: settings.id,
      set: {
        shopName: data.shopName,
        currency: data.currency.toUpperCase(),
        taxRate: data.taxRate.toFixed(2),
      },
    });

  await db.insert(auditLogs).values({
    userId: user.sub,
    action: "settings.update",
    entity: "settings",
    entityId: "1",
    meta: data,
  });

  revalidatePath("/settings");
}
