import { sql, gte, lte, and, eq, desc } from "drizzle-orm";
import { db } from "@/db";
import { sales, saleItems, expenses, expenseCategories } from "@/db/schema";

export type RevenuePoint = { date: string; revenue: number; salesCount: number };
export type PaymentBreakdown = { method: string; total: number; count: number };
export type TopProduct = { name: string; revenue: number; qty: number };
export type ExpenseCategoryBreakdown = { category: string; total: number };

export async function getRevenueTrend(reference = new Date()): Promise<RevenuePoint[]> {
  const monthStart = new Date(reference.getFullYear(), reference.getMonth(), 1);
  const daysInMonth = new Date(reference.getFullYear(), reference.getMonth() + 1, 0).getDate();
  const monthEnd = new Date(reference.getFullYear(), reference.getMonth(), daysInMonth, 23, 59, 59, 999);

  const rows = await db
    .select({
      day: sql<string>`to_char(date_trunc('day', ${sales.createdAt}), 'YYYY-MM-DD')`,
      revenue: sql<string>`coalesce(sum(${sales.total}), 0)`,
      salesCount: sql<number>`count(*)`,
    })
    .from(sales)
    .where(and(gte(sales.createdAt, monthStart), lte(sales.createdAt, monthEnd)))
    .groupBy(sql`date_trunc('day', ${sales.createdAt})`)
    .orderBy(sql`date_trunc('day', ${sales.createdAt})`);

  const byDay = new Map(rows.map((r) => [r.day, r]));
  const points: RevenuePoint[] = [];
  for (let i = 0; i < daysInMonth; i++) {
    const d = new Date(monthStart.getFullYear(), monthStart.getMonth(), 1 + i);
    const key = d.toISOString().slice(0, 10);
    const row = byDay.get(key);
    points.push({
      date: key,
      revenue: row ? Number(row.revenue) : 0,
      salesCount: row ? Number(row.salesCount) : 0,
    });
  }
  return points;
}

export async function getPaymentMethodBreakdown(): Promise<PaymentBreakdown[]> {
  const rows = await db
    .select({
      method: sales.paymentMethod,
      total: sql<string>`coalesce(sum(${sales.total}), 0)`,
      count: sql<number>`count(*)`,
    })
    .from(sales)
    .groupBy(sales.paymentMethod);

  return rows.map((r) => ({
    method: r.method,
    total: Number(r.total),
    count: Number(r.count),
  }));
}

export async function getTopProducts(limit = 5, days = 30): Promise<TopProduct[]> {
  const since = new Date();
  since.setDate(since.getDate() - days);

  const rows = await db
    .select({
      name: saleItems.name,
      revenue: sql<string>`coalesce(sum(${saleItems.lineTotal}), 0)`,
      qty: sql<number>`coalesce(sum(${saleItems.qty}), 0)`,
    })
    .from(saleItems)
    .innerJoin(sales, eq(saleItems.saleId, sales.id))
    .where(gte(sales.createdAt, since))
    .groupBy(saleItems.name)
    .orderBy(desc(sql`sum(${saleItems.lineTotal})`))
    .limit(limit);

  return rows.map((r) => ({ name: r.name, revenue: Number(r.revenue), qty: Number(r.qty) }));
}

export async function getExpenseCategoryBreakdown(): Promise<ExpenseCategoryBreakdown[]> {
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

  const rows = await db
    .select({
      category: sql<string>`coalesce(${expenseCategories.name}, 'Uncategorized')`,
      total: sql<string>`coalesce(sum(${expenses.amount}), 0)`,
    })
    .from(expenses)
    .leftJoin(expenseCategories, eq(expenses.categoryId, expenseCategories.id))
    .where(gte(expenses.spentAt, monthStart))
    .groupBy(expenseCategories.name)
    .orderBy(desc(sql`sum(${expenses.amount})`));

  return rows.map((r) => ({ category: r.category, total: Number(r.total) }));
}
