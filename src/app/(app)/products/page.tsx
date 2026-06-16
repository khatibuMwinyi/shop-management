import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { products, categories } from "@/db/schema";
import { NeuCard, PageHeader, Badge, CardHeader } from "@/components/ui";
import { DataTable, type Column } from "@/components/DataTable";
import { PaginationBar } from "@/components/PaginationBar";
import { money, moneyShort } from "@/lib/format";
import { NewProductButton } from "./NewProductButton";

export const dynamic = "force-dynamic";

const PER_PAGE = 5;

export default async function ProductsPage(props: { searchParams?: Promise<{ page?: string }> }) {
  const searchParams = await props.searchParams;
  const currentPage = Math.max(1, Number(searchParams?.page) || 1);

  const cats = await db
    .select({ id: categories.id, name: categories.name })
    .from(categories)
    .orderBy(asc(categories.name));

  const rows = await db
    .select({
      id: products.id,
      sku: products.sku,
      name: products.name,
      category: categories.name,
      cost: products.costPrice,
      sell: products.sellPrice,
      stock: products.stockQty,
      reorder: products.reorderLevel,
      active: products.active,
    })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .orderBy(asc(products.name));

  const totalPages = Math.ceil(rows.length / PER_PAGE);
  const page = rows.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);

  return (
    <>
      <PageHeader
        title="Products"
        subtitle={`${rows.length} items in catalog`}
        action={<NewProductButton categories={cats} />}
      />

      <NeuCard>
        <CardHeader eyebrow="Catalog" title="All Products" />
        <DataTable
          columns={[
            { key: "sku", label: "SKU", render: (p) => <span className="data-mono">{p.sku}</span> },
            { key: "name", label: "Name", render: (p) => <span className="font-semibold text-on-surface">{p.name}</span> },
            { key: "category", label: "Category", render: (p) => <span className="text-on-surface-variant">{p.category ?? "—"}</span> },
            { key: "cost", label: "Cost (TZS)", className: "text-right", thClassName: "text-right", render: (p) => <span className="data-mono">{moneyShort(p.cost)}</span> },
            { key: "sell", label: "Price (TZS)", className: "text-right", thClassName: "text-right", render: (p) => <span className="data-mono font-semibold">{moneyShort(p.sell)}</span> },
            { key: "stock", label: "Stock", className: "text-right", thClassName: "text-right", render: (p) => <span className="data-mono">{p.stock}</span> },
            {
              key: "status",
              label: "Status",
              className: "text-right",
              thClassName: "text-right",
              render: (p) => {
                const low = p.stock <= p.reorder;
                return !p.active ? (
                  <Badge tone="neutral">Inactive</Badge>
                ) : low ? (
                  <Badge tone={p.stock === 0 ? "danger" : "warning"}>
                    {p.stock === 0 ? "Out" : "Low"}
                  </Badge>
                ) : (
                  <Badge tone="success">OK</Badge>
                );
              },
            },
          ]}
          data={page}
          cardTitle="name"
          emptyMessage="No products yet."
          keyExtractor={(p) => String(p.id)}
        />
        <PaginationBar currentPage={currentPage} totalPages={totalPages} basePath="/products" />
      </NeuCard>
    </>
  );
}
