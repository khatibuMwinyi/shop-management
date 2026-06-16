import { desc, gte, sql } from "drizzle-orm";
import { db } from "@/db";
import { sales } from "@/db/schema";
import { DataTable, type Column } from "@/components/DataTable";
import { NeuCard, PageHeader, StatCard, CardHeader } from "@/components/ui";
import { money, dateTime } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function SalesPage() {
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

  const [agg] = await db
    .select({
      total: sql<string>`coalesce(sum(${sales.total}), 0)`,
      count: sql<number>`count(*)`,
      avg: sql<string>`coalesce(avg(${sales.total}), 0)`,
    })
    .from(sales)
    .where(gte(sales.createdAt, monthStart));

  const rows = await db
    .select()
    .from(sales)
    .orderBy(desc(sales.createdAt))
    .limit(50);

  return (
    <>
      <PageHeader title="Sales & Reports" subtitle="Transaction history and performance" />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <StatCard label="Revenue (MTD)" value={money(agg.total)} />
        <StatCard label="Transactions (MTD)" value={String(agg.count)} />
        <StatCard label="Avg. Sale (MTD)" value={money(agg.avg)} />
      </div>

      <NeuCard className="mt-6">
        <CardHeader eyebrow="Reports" title="Recent Transactions" />
        <DataTable
          columns={[
            { key: "receipt", label: "Receipt", render: (s) => <span className="data-mono">{s.receiptNo}</span> },
            { key: "when", label: "When", render: (s) => <span className="text-on-surface-variant">{dateTime(s.createdAt)}</span> },
            { key: "payment", label: "Payment", render: (s) => <span className="capitalize">{s.paymentMethod}</span> },
            { key: "subtotal", label: "Subtotal", className: "text-right", render: (s) => <span className="data-mono">{money(s.subtotal)}</span> },
            { key: "tax", label: "Tax", className: "text-right", render: (s) => <span className="data-mono">{money(s.tax)}</span> },
            { key: "total", label: "Total", className: "text-right", render: (s) => <span className="data-mono font-semibold">{money(s.total)}</span> },
          ]}
          data={rows}
          cardTitle="receiptNo"
          emptyMessage="No sales recorded yet."
          keyExtractor={(s) => String(s.id)}
        />
      </NeuCard>
    </>
  );
}
