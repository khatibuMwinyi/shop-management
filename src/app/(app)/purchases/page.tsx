import { desc, eq, asc } from "drizzle-orm";
import { db } from "@/db";
import { purchases, suppliers, products } from "@/db/schema";
import { DataTable } from "@/components/DataTable";
import { NeuCard, PageHeader, Badge, CardHeader } from "@/components/ui";
import { money, dateShort } from "@/lib/format";
import { NewPurchaseButton } from "./NewPurchaseButton";

export const dynamic = "force-dynamic";

const STATUS_TONE = {
  draft: "warning",
  received: "success",
  cancelled: "danger",
} as const;

export default async function PurchasesPage() {
  const supplierList = await db
    .select({ id: suppliers.id, name: suppliers.name })
    .from(suppliers)
    .orderBy(asc(suppliers.name));

  const productList = (
    await db
      .select({ id: products.id, name: products.name, sku: products.sku, cost: products.costPrice })
      .from(products)
      .where(eq(products.active, true))
      .orderBy(asc(products.name))
  ).map((p) => ({ ...p, cost: Number(p.cost) }));

  const rows = await db
    .select({
      id: purchases.id,
      ref: purchases.ref,
      supplier: suppliers.name,
      total: purchases.total,
      status: purchases.status,
      at: purchases.createdAt,
    })
    .from(purchases)
    .leftJoin(suppliers, eq(purchases.supplierId, suppliers.id))
    .orderBy(desc(purchases.createdAt))
    .limit(50);

  return (
    <>
      <PageHeader
        title="Purchases"
        subtitle="Stock intake from suppliers"
        action={<NewPurchaseButton products={productList} suppliers={supplierList} />}
      />

      <NeuCard>
        <CardHeader eyebrow="Stock Intake" title="Purchase Orders" />
        <DataTable
          columns={[
            { key: "ref", label: "Ref", render: (p) => <span className="data-mono">{p.ref}</span> },
            { key: "supplier", label: "Supplier", render: (p) => <span className="font-semibold">{p.supplier ?? "—"}</span> },
            { key: "date", label: "Date", render: (p) => <span className="text-on-surface-variant">{dateShort(p.at)}</span> },
            { key: "total", label: "Total", className: "text-right", render: (p) => <span className="data-mono font-semibold">{money(p.total)}</span> },
            { key: "status", label: "Status", className: "text-right", render: (p) => <Badge tone={STATUS_TONE[p.status]}>{p.status}</Badge> },
          ]}
          data={rows}
          cardTitle="ref"
          emptyMessage="No purchase orders recorded yet."
          keyExtractor={(p) => String(p.id)}
        />
      </NeuCard>
    </>
  );
}
