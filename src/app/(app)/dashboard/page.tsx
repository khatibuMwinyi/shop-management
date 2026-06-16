import { sql, desc, lte, gte, and, eq } from "drizzle-orm";
import { db } from "@/db";
import { sales, products, expenses } from "@/db/schema";
import { NeuCard, PageHeader, StatCard, Badge, CardHeader } from "@/components/ui";
import { PaginationBar } from "@/components/PaginationBar";
import { money, dateTime } from "@/lib/format";
import { DataTable, type Column } from "@/components/DataTable";
import {
  getRevenueTrend,
  getPaymentMethodBreakdown,
  getTopProducts,
  getExpenseCategoryBreakdown,
} from "@/lib/dashboard-queries";
import { DashboardCharts } from "./DashboardCharts";

export const dynamic = "force-dynamic";

const PAYMENT_METHODS = ["cash", "card", "mobile", "other"] as const;

const PER_PAGE = 5;

export default async function DashboardPage(props: { searchParams?: Promise<{ page?: string }> }) {
  const searchParams = await props.searchParams;
  const currentPage = Math.max(1, Number(searchParams?.page) || 1);

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [todaySales] = await db
    .select({
      total: sql<string>`coalesce(sum(${sales.total}), 0)`,
      count: sql<number>`count(*)`,
    })
    .from(sales)
    .where(gte(sales.createdAt, startOfDay));

  const [productStats] = await db
    .select({
      count: sql<number>`count(*)`,
      lowStock: sql<number>`count(*) filter (where ${products.stockQty} <= ${products.reorderLevel})`,
    })
    .from(products)
    .where(eq(products.active, true));

  const [monthExpenses] = await db
    .select({ total: sql<string>`coalesce(sum(${expenses.amount}), 0)` })
    .from(expenses)
    .where(
      gte(
        expenses.spentAt,
        new Date(new Date().getFullYear(), new Date().getMonth(), 1)
      )
    );

  const allRecent = await db
    .select()
    .from(sales)
    .orderBy(desc(sales.createdAt))
    .limit(50);

  const lowStock = await db
    .select()
    .from(products)
    .where(and(eq(products.active, true), lte(products.stockQty, products.reorderLevel)))
    .orderBy(products.stockQty)
    .limit(6);

  const [revenueTrend, paymentBreakdownRaw, topProducts, expenseBreakdown] = await Promise.all([
    getRevenueTrend(),
    getPaymentMethodBreakdown(),
    getTopProducts(),
    getExpenseCategoryBreakdown(),
  ]);

  const paymentMap = new Map(paymentBreakdownRaw.map((p) => [p.method, p]));
  const paymentBreakdown = PAYMENT_METHODS.map(
    (m) => paymentMap.get(m) ?? { method: m, total: 0, count: 0 }
  );

  const totalPages = Math.ceil(allRecent.length / PER_PAGE);
  const recent = allRecent.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Live snapshot of store performance"
      />

      <div className="grid grid-cols-2 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Today's Revenue" value={money(todaySales.total)} delta="Live" positive />
        <StatCard label="Today's Sales" value={String(todaySales.count)} />
        <StatCard label="Active Products" value={String(productStats?.count ?? 0)} />
        <StatCard
          label="Low Stock Items"
          value={String(productStats?.lowStock ?? 0)}
          delta={Number(productStats?.lowStock ?? 0) > 0 ? "Needs attention" : "All good"}
          positive={Number(productStats?.lowStock ?? 0) === 0}
          tone={Number(productStats?.lowStock ?? 0) > 0 ? "danger" : "neutral"}
        />
      </div>

      <DashboardCharts
        revenueTrend={revenueTrend}
        paymentBreakdown={paymentBreakdown}
        topProducts={topProducts}
        expenseBreakdown={expenseBreakdown}
      />

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <NeuCard className="lg:col-span-2">
          <CardHeader
            eyebrow="Overview"
            title="Recent Sales"
            action={
              <span className="label-caps text-on-surface-variant">
                MTD Expenses {money(monthExpenses.total)}
              </span>
            }
          />
          <DataTable
            columns={[
              { key: "receipt", label: "Receipt", render: (s) => <span className="data-mono">{s.receiptNo}</span> },
              { key: "when", label: "When", render: (s) => <span className="text-on-surface-variant">{dateTime(s.createdAt)}</span> },
              { key: "payment", label: "Payment", render: (s) => <span className="capitalize">{s.paymentMethod}</span> },
              { key: "total", label: "Total", className: "text-right", render: (s) => <span className="data-mono font-semibold">{money(s.total)}</span> },
            ]}
            data={recent}
            cardTitle="receiptNo"
            emptyMessage="No sales yet. Open the POS to record your first transaction."
            keyExtractor={(s) => String(s.id)}
          />
          <PaginationBar currentPage={currentPage} totalPages={totalPages} basePath="/dashboard" />
        </NeuCard>

        <NeuCard>
          <CardHeader eyebrow="Inventory" title="Low Stock" />
          {lowStock.length === 0 ? (
            <p className="py-10 text-center text-sm text-on-surface-variant">
              Everything is well stocked.
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {lowStock.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-on-surface">{p.name}</p>
                    <p className="data-mono text-xs text-on-surface-variant">{p.sku}</p>
                  </div>
                  <Badge tone={p.stockQty === 0 ? "danger" : "warning"}>
                    {p.stockQty} left
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </NeuCard>
      </div>
    </>
  );
}
