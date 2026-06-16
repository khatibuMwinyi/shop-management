"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { users, auditLogs } from "@/db/schema";
import { requireOwner, hashPassword } from "@/lib/auth";

const schema = z.object({
  name: z.string().min(1).max(120),
  email: z.string().email().max(160),
  password: z.string().min(6).max(100),
  role: z.enum(["owner", "shopkeeper"]),
});

export type ActionResult = { ok: boolean; error?: string };

export async function createUser(formData: FormData): Promise<ActionResult> {
  const actor = await requireOwner();
  const parsed = schema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    role: formData.get("role"),
  });
  if (!parsed.success)
    return { ok: false, error: "Check fields (password min 6 chars)." };
  const d = parsed.data;

  try {
    const [u] = await db
      .insert(users)
      .values({
        name: d.name,
        email: d.email.toLowerCase(),
        passwordHash: await hashPassword(d.password),
        role: d.role,
      })
      .returning();

    await db.insert(auditLogs).values({
      userId: actor.sub,
      action: "user.create",
      entity: "user",
      entityId: u.id,
      meta: { email: d.email, role: d.role },
    });
  } catch (e) {
    const msg = String(e);
    if (msg.includes("unique") || msg.includes("duplicate"))
      return { ok: false, error: "Email already in use." };
    return { ok: false, error: "Could not create user." };
  }

  revalidatePath("/users");
  return { ok: true };
}
