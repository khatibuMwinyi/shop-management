"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { expenses, auditLogs } from "@/db/schema";
import { requireUser } from "@/lib/auth";

const schema = z.object({
  categoryId: z.coerce.number().int().positive().optional(),
  amount: z.coerce.number().positive(),
  description: z.string().max(500).optional(),
  spentAt: z.string().optional(),
});

export type ActionResult = { ok: boolean; error?: string };

export async function createExpense(formData: FormData): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = schema.safeParse({
    categoryId: formData.get("categoryId") || undefined,
    amount: formData.get("amount"),
    description: formData.get("description") || undefined,
    spentAt: formData.get("spentAt") || undefined,
  });
  if (!parsed.success) return { ok: false, error: "Enter a valid amount." };
  const d = parsed.data;

  const [row] = await db
    .insert(expenses)
    .values({
      categoryId: d.categoryId ?? null,
      amount: d.amount.toFixed(2),
      description: d.description ?? null,
      spentAt: d.spentAt ? new Date(d.spentAt) : new Date(),
      createdBy: user.sub,
    })
    .returning();

  await db.insert(auditLogs).values({
    userId: user.sub,
    action: "expense.create",
    entity: "expense",
    entityId: row.id,
    meta: { amount: d.amount },
  });

  revalidatePath("/expenses");
  return { ok: true };
}
