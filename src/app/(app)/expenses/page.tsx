import { desc, eq, gte, sql } from "drizzle-orm";
import { db } from "@/db";
import { expenses, expenseCategories } from "@/db/schema";
import { NeuCard, PageHeader, StatCard, CardHeader } from "@/components/ui";
import { money, dateShort } from "@/lib/format";
import { DataTable, type Column } from "@/components/DataTable";
import { NewExpenseButton } from "./NewExpenseButton";

export const dynamic = "force-dynamic";

export default async function ExpensesPage() {
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

  const cats = await db
    .select({ id: expenseCategories.id, name: expenseCategories.name })
    .from(expenseCategories)
    .orderBy(expenseCategories.name);

  const [agg] = await db
    .select({ total: sql<string>`coalesce(sum(${expenses.amount}), 0)`, count: sql<number>`count(*)` })
    .from(expenses)
    .where(gte(expenses.spentAt, monthStart));

  const rows = await db
    .select({
      id: expenses.id,
      category: expenseCategories.name,
      amount: expenses.amount,
      description: expenses.description,
      at: expenses.spentAt,
    })
    .from(expenses)
    .leftJoin(expenseCategories, eq(expenses.categoryId, expenseCategories.id))
    .orderBy(desc(expenses.spentAt))
    .limit(50);

  return (
    <>
      <PageHeader
        title="Expenses"
        subtitle="Operating costs and outflows"
        action={<NewExpenseButton categories={cats} />}
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <StatCard label="Expenses (MTD)" value={money(agg.total)} />
        <StatCard label="Entries (MTD)" value={String(agg.count)} />
      </div>

      <NeuCard className="mt-6">
        <CardHeader eyebrow="Outflows" title="Recent Expenses" />
        <DataTable
          columns={[
            { key: "date", label: "Date", render: (e) => <span className="text-on-surface-variant">{dateShort(e.at)}</span> },
            { key: "category", label: "Category", render: (e) => <span className="font-semibold">{e.category ?? "—"}</span> },
            { key: "description", label: "Description", render: (e) => <span className="text-on-surface-variant">{e.description ?? "—"}</span> },
            { key: "amount", label: "Amount", className: "text-right", render: (e) => <span className="data-mono font-semibold">{money(e.amount)}</span> },
          ]}
          data={rows}
          cardTitle="category"
          emptyMessage="No expenses recorded yet."
          keyExtractor={(e) => String(e.id)}
        />
      </NeuCard>
    </>
  );
}
