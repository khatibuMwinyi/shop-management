import { config } from "dotenv";
config({ path: ".env.local" });

import {
  users,
  categories,
  products,
  expenseCategories,
  settings,
} from "./schema";
import bcrypt from "bcryptjs";

async function main() {
  console.log("Seeding…");
  // Import after env is loaded (ESM hoists static imports above config()).
  const { db } = await import("./index");

  const ownerHash = await bcrypt.hash("owner123", 10);
  const keeperHash = await bcrypt.hash("keeper123", 10);

  await db
    .insert(users)
    .values([
      { name: "Shop Owner", email: "owner@retailos.app", passwordHash: ownerHash, role: "owner" },
      { name: "Shop Keeper", email: "keeper@retailos.app", passwordHash: keeperHash, role: "shopkeeper" },
    ])
    .onConflictDoNothing();

  const cats = await db
    .insert(categories)
    .values([
      { name: "Beverages" },
      { name: "Snacks" },
      { name: "Household" },
      { name: "Electronics" },
    ])
    .onConflictDoNothing()
    .returning();

  const beverages = cats.find((c) => c.name === "Beverages")?.id ?? null;
  const snacks = cats.find((c) => c.name === "Snacks")?.id ?? null;

  await db
    .insert(products)
    .values([
      { sku: "BEV-001", barcode: "8901234567890", name: "Cola 500ml", categoryId: beverages, costPrice: "0.60", sellPrice: "1.20", stockQty: 120, reorderLevel: 24 },
      { sku: "BEV-002", barcode: "8901234567891", name: "Water 1L", categoryId: beverages, costPrice: "0.30", sellPrice: "0.80", stockQty: 8, reorderLevel: 20 },
      { sku: "SNK-001", barcode: "8901234567892", name: "Potato Chips", categoryId: snacks, costPrice: "0.70", sellPrice: "1.50", stockQty: 60, reorderLevel: 15 },
      { sku: "SNK-002", barcode: "8901234567893", name: "Chocolate Bar", categoryId: snacks, costPrice: "0.50", sellPrice: "1.10", stockQty: 4, reorderLevel: 12 },
    ])
    .onConflictDoNothing();

  await db
    .insert(expenseCategories)
    .values([{ name: "Rent" }, { name: "Utilities" }, { name: "Salaries" }, { name: "Supplies" }])
    .onConflictDoNothing();

  await db
    .insert(settings)
    .values({ id: 1, shopName: "StockPilot Demo Store", currency: "TZS", taxRate: "8.00" })
    .onConflictDoNothing();

  console.log("Done. Logins: owner@retailos.app / owner123  |  keeper@retailos.app / keeper123");
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
