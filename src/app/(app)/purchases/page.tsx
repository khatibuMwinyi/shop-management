import { desc, eq, asc } from "drizzle-orm";
import { db } from "@/db";
import { purchases, suppliers, products } from "@/db/schema";
import { DataTable } from "@/components/DataTable";
import { PaginationBar } from "@/components/PaginationBar";
import { NeuCard, PageHeader, Badge, CardHeader } from "@/components/ui";
import { money, moneyShort, dateShort } from "@/lib/format";
import { NewPurchaseButton } from "./NewPurchaseButton";

export const dynamic = "force-dynamic";

const PER_PAGE = 5;

const STATUS_TONE = {
  draft: "warning",
  received: "success",
  cancelled: "danger",
} as const;

export default async function PurchasesPage(props: { searchParams?: Promise<{ page?: string }> }) {
  const searchParams = await props.searchParams;
  const currentPage = Math.max(1, Number(searchParams?.page) || 1);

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

  const totalPages = Math.ceil(rows.length / PER_PAGE);
  const page = rows.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);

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
            { key: "total", label: "Total (TZS)", className: "text-right", thClassName: "text-right", render: (p) => <span className="data-mono font-semibold">{moneyShort(p.total)}</span> },
            { key: "status", label: "Status", className: "text-right", thClassName: "text-right", render: (p) => <Badge tone={STATUS_TONE[p.status]}>{p.status}</Badge> },
          ]}
          data={page}
          cardTitle="ref"
          emptyMessage="No purchase orders recorded yet."
          keyExtractor={(p) => String(p.id)}
        />
        <PaginationBar currentPage={currentPage} totalPages={totalPages} basePath="/purchases" />
      </NeuCard>
    </>
  );
}
