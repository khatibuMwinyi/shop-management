import { config } from "dotenv";
config({ path: ".env.local" });

import bcrypt from "bcryptjs";
import { sql } from "drizzle-orm";

async function main() {
  console.log("Wiping…");
  const { db } = await import("./index");
  const {
    users,
    categories,
    products,
    suppliers,
    customers,
    purchases,
    purchaseItems,
    inventoryTransactions,
    sales,
    saleItems,
    expenseCategories,
    expenses,
    settings,
  } = await import("./schema");

  await db.execute(sql`
    TRUNCATE TABLE
      audit_logs, sale_items, sales, inventory_transactions,
      purchase_items, purchases, expenses, expense_categories,
      products, categories, customers, suppliers, settings, users
    RESTART IDENTITY CASCADE
  `);

  console.log("Seeding…");

  const ownerHash = await bcrypt.hash("12345678", 10);
  const keeperHash = await bcrypt.hash("12345678", 10);

  const [owner, keeper] = await db
    .insert(users)
    .values([
      {
        name: "Pius Pius",
        email: "pius@gmail.com",
        passwordHash: ownerHash,
        role: "owner",
        createdAt: new Date("2026-06-10T00:00:00Z"),
        updatedAt: new Date("2026-06-10T00:00:00Z"),
      },
      {
        name: "Jamal Ally",
        email: "jamal@gmail.com",
        passwordHash: keeperHash,
        role: "shopkeeper",
      },
    ])
    .returning();

  const cats = await db
    .insert(categories)
    .values([
      { name: "Beverages" },
      { name: "Snacks" },
      { name: "Household" },
      { name: "Electronics" },
      { name: "Bakery" },
    ])
    .returning();

  const catId = (name: string) => cats.find((c) => c.name === name)!.id;

  const prods = await db
    .insert(products)
    .values([
      { sku: "BEV-001", barcode: "8901234567890", name: "Cola 500ml", categoryId: catId("Beverages"), costPrice: "700.00", sellPrice: "1200.00", stockQty: 120, reorderLevel: 24 },
      { sku: "BEV-002", barcode: "8901234567891", name: "Water 1L", categoryId: catId("Beverages"), costPrice: "400.00", sellPrice: "800.00", stockQty: 8, reorderLevel: 20 },
      { sku: "BEV-003", barcode: "8901234567894", name: "Orange Juice 1L", categoryId: catId("Beverages"), costPrice: "1500.00", sellPrice: "2500.00", stockQty: 45, reorderLevel: 15 },
      { sku: "SNK-001", barcode: "8901234567892", name: "Potato Chips", categoryId: catId("Snacks"), costPrice: "900.00", sellPrice: "1500.00", stockQty: 60, reorderLevel: 15 },
      { sku: "SNK-002", barcode: "8901234567893", name: "Chocolate Bar", categoryId: catId("Snacks"), costPrice: "600.00", sellPrice: "1100.00", stockQty: 4, reorderLevel: 12 },
      { sku: "HSE-001", barcode: "8901234567895", name: "Dish Soap 500ml", categoryId: catId("Household"), costPrice: "2200.00", sellPrice: "3500.00", stockQty: 30, reorderLevel: 10 },
      { sku: "HSE-002", barcode: "8901234567896", name: "Laundry Powder 1kg", categoryId: catId("Household"), costPrice: "5500.00", sellPrice: "8000.00", stockQty: 18, reorderLevel: 8 },
      { sku: "ELC-001", barcode: "8901234567897", name: "AA Batteries (4pk)", categoryId: catId("Electronics"), costPrice: "3000.00", sellPrice: "5000.00", stockQty: 50, reorderLevel: 10 },
      { sku: "BKY-001", barcode: "8901234567898", name: "White Bread", categoryId: catId("Bakery"), costPrice: "1200.00", sellPrice: "2000.00", stockQty: 25, reorderLevel: 10 },
      { sku: "BKY-002", barcode: "8901234567899", name: "Muffin", categoryId: catId("Bakery"), costPrice: "800.00", sellPrice: "1500.00", stockQty: 3, reorderLevel: 12 },
    ])
    .returning();

  const prodId = (sku: string) => prods.find((p) => p.sku === sku)!.id;

  const sups = await db
    .insert(suppliers)
    .values([
      { name: "Coastal Beverages Ltd", phone: "+255700111222", email: "sales@coastalbev.co.tz" },
      { name: "Dar Snacks Wholesale", phone: "+255700333444", email: "orders@darsnacks.co.tz" },
      { name: "CleanHome Supplies", phone: "+255700555666", email: "info@cleanhome.co.tz" },
    ])
    .returning();

  const custs = await db
    .insert(customers)
    .values([
      { name: "Walk-in Customer", phone: null, email: null },
      { name: "Amina Hassan", phone: "+255711222333", email: "amina.hassan@gmail.com" },
      { name: "John Mwangi", phone: "+255711444555", email: "john.mwangi@gmail.com" },
    ])
    .returning();

  const [purchase1, purchase2] = await db
    .insert(purchases)
    .values([
      { ref: "PO-0001", supplierId: sups[0].id, total: "180000.00", status: "received", createdBy: owner.id },
      { ref: "PO-0002", supplierId: sups[1].id, total: "96000.00", status: "received", createdBy: keeper.id },
    ])
    .returning();

  await db.insert(purchaseItems).values([
    { purchaseId: purchase1.id, productId: prodId("BEV-001"), qty: 200, unitCost: "700.00" },
    { purchaseId: purchase1.id, productId: prodId("BEV-002"), qty: 100, unitCost: "400.00" },
    { purchaseId: purchase2.id, productId: prodId("SNK-001"), qty: 80, unitCost: "900.00" },
    { purchaseId: purchase2.id, productId: prodId("SNK-002"), qty: 40, unitCost: "600.00" },
  ]);

  await db.insert(inventoryTransactions).values([
    { productId: prodId("BEV-001"), type: "purchase", qtyChange: 200, ref: purchase1.ref, createdBy: owner.id },
    { productId: prodId("BEV-002"), type: "purchase", qtyChange: 100, ref: purchase1.ref, createdBy: owner.id },
    { productId: prodId("SNK-001"), type: "purchase", qtyChange: 80, ref: purchase2.ref, createdBy: keeper.id },
    { productId: prodId("SNK-002"), type: "purchase", qtyChange: 40, ref: purchase2.ref, createdBy: keeper.id },
  ]);

  const saleRows = [
    { receiptNo: "RCT-0001", customerId: custs[1].id, items: [["BEV-001", 2, "1200.00"], ["SNK-001", 1, "1500.00"]], paymentMethod: "cash" as const, createdBy: keeper.id },
    { receiptNo: "RCT-0002", customerId: custs[0].id, items: [["BEV-002", 3, "800.00"], ["BKY-001", 1, "2000.00"]], paymentMethod: "mobile" as const, createdBy: keeper.id },
    { receiptNo: "RCT-0003", customerId: custs[2].id, items: [["HSE-001", 1, "3500.00"], ["ELC-001", 2, "5000.00"]], paymentMethod: "card" as const, createdBy: owner.id },
    { receiptNo: "RCT-0004", customerId: custs[0].id, items: [["BKY-002", 2, "1500.00"], ["BEV-003", 1, "2500.00"]], paymentMethod: "cash" as const, createdBy: keeper.id },
  ];

  for (const row of saleRows) {
    const subtotal = row.items.reduce((sum, [, qty, price]) => sum + Number(qty) * Number(price), 0);
    const [sale] = await db
      .insert(sales)
      .values({
        receiptNo: row.receiptNo,
        customerId: row.customerId,
        subtotal: subtotal.toFixed(2),
        discount: "0.00",
        tax: "0.00",
        total: subtotal.toFixed(2),
        paymentMethod: row.paymentMethod,
        createdBy: row.createdBy,
      })
      .returning();

    for (const [sku, qty, price] of row.items) {
      const p = prods.find((x) => x.sku === sku)!;
      await db.insert(saleItems).values({
        saleId: sale.id,
        productId: p.id,
        name: p.name,
        qty: Number(qty),
        unitPrice: String(price),
        lineTotal: (Number(qty) * Number(price)).toFixed(2),
      });
      await db.insert(inventoryTransactions).values({
        productId: p.id,
        type: "sale",
        qtyChange: -Number(qty),
        ref: row.receiptNo,
        createdBy: row.createdBy,
      });
    }
  }

  const expCats = await db
    .insert(expenseCategories)
    .values([{ name: "Rent" }, { name: "Utilities" }, { name: "Salaries" }, { name: "Supplies" }])
    .returning();

  const expCatId = (name: string) => expCats.find((c) => c.name === name)!.id;

  await db.insert(expenses).values([
    { categoryId: expCatId("Rent"), amount: "25000.00", description: "June shop rent", createdBy: owner.id },
    { categoryId: expCatId("Utilities"), amount: "6500.00", description: "Electricity bill", createdBy: owner.id },
    { categoryId: expCatId("Salaries"), amount: "20000.00", description: "Jamal's salary", createdBy: owner.id },
    { categoryId: expCatId("Supplies"), amount: "1500.00", description: "Receipt paper rolls", createdBy: keeper.id },
  ]);

  await db.insert(settings).values({ id: 1, shopName: "Pius General Store", currency: "TZS", taxRate: "0.00" });

  console.log("Done. Logins: pius@gmail.com / 12345678 (owner)  |  jamal@gmail.com / 12345678 (shopkeeper)");
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
