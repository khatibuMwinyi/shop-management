import { desc, gte, sql } from "drizzle-orm";
import { db } from "@/db";
import { sales } from "@/db/schema";
import { DataTable, type Column } from "@/components/DataTable";
import { PaginationBar } from "@/components/PaginationBar";
import { NeuCard, PageHeader, StatCard, CardHeader } from "@/components/ui";
import { money, moneyShort, dateTime } from "@/lib/format";

export const dynamic = "force-dynamic";

const PER_PAGE = 5;

export default async function SalesPage(props: { searchParams?: Promise<{ page?: string }> }) {
  const searchParams = await props.searchParams;
  const currentPage = Math.max(1, Number(searchParams?.page) || 1);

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

  const totalPages = Math.ceil(rows.length / PER_PAGE);
  const page = rows.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);

  return (
    <>
      <PageHeader title="Sales & Reports" subtitle="Transaction history and performance" />

      <div className="grid grid-cols-2 gap-5 sm:grid-cols-3">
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
            { key: "subtotal", label: "Subtotal (TZS)", className: "text-right", thClassName: "text-right", render: (s) => <span className="data-mono">{moneyShort(s.subtotal)}</span> },
            { key: "tax", label: "Tax (TZS)", className: "text-right", thClassName: "text-right", render: (s) => <span className="data-mono">{moneyShort(s.tax)}</span> },
            { key: "total", label: "Total (TZS)", className: "text-right", thClassName: "text-right", render: (s) => <span className="data-mono font-semibold">{moneyShort(s.total)}</span> },
          ]}
          data={page}
          cardTitle="receiptNo"
          emptyMessage="No sales recorded yet."
          keyExtractor={(s) => String(s.id)}
        />
        <PaginationBar currentPage={currentPage} totalPages={totalPages} basePath="/sales" />
      </NeuCard>
    </>
  );
}
