import { desc, eq, lte } from "drizzle-orm";
import { db } from "@/db";
import { inventoryTransactions, products } from "@/db/schema";
import { NeuCard, PageHeader, StatCard, Badge, CardHeader } from "@/components/ui";
import { DataTable, type Column } from "@/components/DataTable";
import { dateTime } from "@/lib/format";

export const dynamic = "force-dynamic";

const TYPE_TONE = {
  purchase: "success",
  sale: "neutral",
  adjustment: "warning",
} as const;

export default async function InventoryPage() {
  const txns = await db
    .select({
      id: inventoryTransactions.id,
      type: inventoryTransactions.type,
      qty: inventoryTransactions.qtyChange,
      reason: inventoryTransactions.reason,
      ref: inventoryTransactions.ref,
      at: inventoryTransactions.createdAt,
      product: products.name,
      sku: products.sku,
    })
    .from(inventoryTransactions)
    .leftJoin(products, eq(inventoryTransactions.productId, products.id))
    .orderBy(desc(inventoryTransactions.createdAt))
    .limit(50);

  const low = await db
    .select()
    .from(products)
    .where(lte(products.stockQty, products.reorderLevel));

  const totalUnits = (
    await db.select({ s: products.stockQty }).from(products)
  ).reduce((s, r) => s + r.s, 0);

  return (
    <>
      <PageHeader title="Inventory" subtitle="Stock levels and movement history" />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <StatCard label="Total Units On Hand" value={String(totalUnits)} />
        <StatCard
          label="Low / Out of Stock"
          value={String(low.length)}
          delta={low.length ? "Reorder needed" : "Healthy"}
          positive={low.length === 0}
          tone={low.length ? "danger" : "neutral"}
        />
        <StatCard label="Recent Movements" value={String(txns.length)} />
      </div>

      <NeuCard className="mt-6">
        <CardHeader eyebrow="Movements" title="Transaction History" />
        <DataTable
          columns={[
            { key: "when", label: "When", render: (t) => <span className="text-on-surface-variant">{dateTime(t.at)}</span> },
            { key: "product", label: "Product", render: (t) => <span className="font-semibold">{t.product ?? "—"}</span> },
            { key: "type", label: "Type", render: (t) => <Badge tone={TYPE_TONE[t.type]}>{t.type}</Badge> },
            { key: "reason", label: "Reason", render: (t) => <span className="text-on-surface-variant">{t.reason ?? "—"}</span> },
            { key: "ref", label: "Ref", render: (t) => <span className="data-mono text-on-surface-variant">{t.ref ?? "—"}</span> },
            {
              key: "qty",
              label: "Qty",
              className: "text-right",
              render: (t) => (
                <span className={`data-mono font-semibold ${t.qty < 0 ? "text-danger" : "text-success"}`}>
                  {t.qty > 0 ? `+${t.qty}` : t.qty}
                </span>
              ),
            },
          ]}
          data={txns}
          cardTitle="product"
          emptyMessage="No inventory movements yet."
          keyExtractor={(t) => String(t.id)}
        />
      </NeuCard>
    </>
  );
}
