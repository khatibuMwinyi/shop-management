import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { auditLogs, users } from "@/db/schema";
import { requireOwner } from "@/lib/auth";
import { DataTable, type Column } from "@/components/DataTable";
import { PaginationBar } from "@/components/PaginationBar";
import { NeuCard, PageHeader, CardHeader } from "@/components/ui";
import { dateTime } from "@/lib/format";

export const dynamic = "force-dynamic";

const PER_PAGE = 5;

export default async function AuditPage(props: { searchParams?: Promise<{ page?: string }> }) {
  const searchParams = await props.searchParams;
  const currentPage = Math.max(1, Number(searchParams?.page) || 1);

  await requireOwner();

  const rows = await db
    .select({
      id: auditLogs.id,
      action: auditLogs.action,
      entity: auditLogs.entity,
      entityId: auditLogs.entityId,
      meta: auditLogs.meta,
      at: auditLogs.createdAt,
      user: users.name,
    })
    .from(auditLogs)
    .leftJoin(users, eq(auditLogs.userId, users.id))
    .orderBy(desc(auditLogs.createdAt))
    .limit(100);

  const totalPages = Math.ceil(rows.length / PER_PAGE);
  const page = rows.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);

  return (
    <>
      <PageHeader title="Audit Logs" subtitle="Critical operation trail" />

      <NeuCard>
        <CardHeader eyebrow="Trail" title="Audit Events" />
        <DataTable
          columns={[
            { key: "when", label: "When", render: (r) => <span className="text-on-surface-variant">{dateTime(r.at)}</span> },
            { key: "user", label: "User", render: (r) => <span className="font-semibold">{r.user ?? "system"}</span> },
            { key: "action", label: "Action", render: (r) => <span className="data-mono text-primary">{r.action}</span> },
            {
              key: "entity",
              label: "Entity",
              render: (r) => (
                <span className="text-on-surface-variant">
                  {r.entity ?? "—"}
                  {r.entityId ? <span className="data-mono"> · {r.entityId.slice(0, 8)}</span> : null}
                </span>
              ),
            },
            {
              key: "details",
              label: "Details",
              render: (r) => (
                <span className="data-mono text-xs text-on-surface-variant">
                  {r.meta ? JSON.stringify(r.meta) : "—"}
                </span>
              ),
            },
          ]}
          data={page}
          cardTitle="action"
          emptyMessage="No audit events recorded yet."
          keyExtractor={(r) => String(r.id)}
        />
        <PaginationBar currentPage={currentPage} totalPages={totalPages} basePath="/audit" />
      </NeuCard>
    </>
  );
}
