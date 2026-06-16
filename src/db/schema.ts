import {
  pgTable,
  pgEnum,
  uuid,
  text,
  varchar,
  integer,
  numeric,
  boolean,
  timestamp,
  jsonb,
  serial,
} from "drizzle-orm/pg-core";

/* ---- Enums ------------------------------------------------- */
export const roleEnum = pgEnum("role", ["owner", "shopkeeper"]);
export const purchaseStatusEnum = pgEnum("purchase_status", [
  "draft",
  "received",
  "cancelled",
]);
export const invTxnTypeEnum = pgEnum("inv_txn_type", [
  "purchase",
  "sale",
  "adjustment",
]);
export const paymentMethodEnum = pgEnum("payment_method", [
  "cash",
  "card",
  "mobile",
  "other",
]);

/* ---- Users ------------------------------------------------- */
export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  email: varchar("email", { length: 160 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: roleEnum("role").notNull().default("shopkeeper"),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

/* ---- Catalog ----------------------------------------------- */
export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 120 }).notNull().unique(),
});

export const products = pgTable("products", {
  id: uuid("id").defaultRandom().primaryKey(),
  sku: varchar("sku", { length: 64 }).notNull().unique(),
  barcode: varchar("barcode", { length: 64 }),
  name: varchar("name", { length: 200 }).notNull(),
  categoryId: integer("category_id").references(() => categories.id),
  costPrice: numeric("cost_price", { precision: 12, scale: 2 }).notNull().default("0"),
  sellPrice: numeric("sell_price", { precision: 12, scale: 2 }).notNull().default("0"),
  stockQty: integer("stock_qty").notNull().default(0),
  reorderLevel: integer("reorder_level").notNull().default(0),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

/* ---- Partners ---------------------------------------------- */
export const suppliers = pgTable("suppliers", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 160 }).notNull(),
  phone: varchar("phone", { length: 40 }),
  email: varchar("email", { length: 160 }),
  address: text("address"),
});

export const customers = pgTable("customers", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 160 }).notNull(),
  phone: varchar("phone", { length: 40 }),
  email: varchar("email", { length: 160 }),
});

/* ---- Purchases --------------------------------------------- */
export const purchases = pgTable("purchases", {
  id: uuid("id").defaultRandom().primaryKey(),
  ref: varchar("ref", { length: 40 }).notNull().unique(),
  supplierId: uuid("supplier_id").references(() => suppliers.id),
  total: numeric("total", { precision: 14, scale: 2 }).notNull().default("0"),
  status: purchaseStatusEnum("status").notNull().default("draft"),
  createdBy: uuid("created_by").references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const purchaseItems = pgTable("purchase_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  purchaseId: uuid("purchase_id").references(() => purchases.id, { onDelete: "cascade" }).notNull(),
  productId: uuid("product_id").references(() => products.id).notNull(),
  qty: integer("qty").notNull(),
  unitCost: numeric("unit_cost", { precision: 12, scale: 2 }).notNull(),
});

/* ---- Inventory --------------------------------------------- */
export const inventoryTransactions = pgTable("inventory_transactions", {
  id: uuid("id").defaultRandom().primaryKey(),
  productId: uuid("product_id").references(() => products.id).notNull(),
  type: invTxnTypeEnum("type").notNull(),
  qtyChange: integer("qty_change").notNull(),
  reason: text("reason"),
  ref: varchar("ref", { length: 64 }),
  createdBy: uuid("created_by").references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

/* ---- Sales (immutable) ------------------------------------- */
export const sales = pgTable("sales", {
  id: uuid("id").defaultRandom().primaryKey(),
  receiptNo: varchar("receipt_no", { length: 40 }).notNull().unique(),
  customerId: uuid("customer_id").references(() => customers.id),
  subtotal: numeric("subtotal", { precision: 14, scale: 2 }).notNull(),
  discount: numeric("discount", { precision: 14, scale: 2 }).notNull().default("0"),
  tax: numeric("tax", { precision: 14, scale: 2 }).notNull().default("0"),
  total: numeric("total", { precision: 14, scale: 2 }).notNull(),
  paymentMethod: paymentMethodEnum("payment_method").notNull().default("cash"),
  createdBy: uuid("created_by").references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const saleItems = pgTable("sale_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  saleId: uuid("sale_id").references(() => sales.id, { onDelete: "cascade" }).notNull(),
  productId: uuid("product_id").references(() => products.id),
  name: varchar("name", { length: 200 }).notNull(),
  qty: integer("qty").notNull(),
  unitPrice: numeric("unit_price", { precision: 12, scale: 2 }).notNull(),
  lineTotal: numeric("line_total", { precision: 14, scale: 2 }).notNull(),
});

/* ---- Expenses ---------------------------------------------- */
export const expenseCategories = pgTable("expense_categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 120 }).notNull().unique(),
});

export const expenses = pgTable("expenses", {
  id: uuid("id").defaultRandom().primaryKey(),
  categoryId: integer("category_id").references(() => expenseCategories.id),
  amount: numeric("amount", { precision: 14, scale: 2 }).notNull(),
  description: text("description"),
  spentAt: timestamp("spent_at", { withTimezone: true }).defaultNow().notNull(),
  createdBy: uuid("created_by").references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

/* ---- Audit + Settings -------------------------------------- */
export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").references(() => users.id),
  action: varchar("action", { length: 80 }).notNull(),
  entity: varchar("entity", { length: 80 }),
  entityId: varchar("entity_id", { length: 80 }),
  meta: jsonb("meta"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const settings = pgTable("settings", {
  id: integer("id").primaryKey().default(1),
  shopName: varchar("shop_name", { length: 160 }).notNull().default("StockPilot"),
  currency: varchar("currency", { length: 8 }).notNull().default("TZS"),
  taxRate: numeric("tax_rate", { precision: 5, scale: 2 }).notNull().default("0"),
});

export type User = typeof users.$inferSelect;
export type Product = typeof products.$inferSelect;
export type Sale = typeof sales.$inferSelect;
