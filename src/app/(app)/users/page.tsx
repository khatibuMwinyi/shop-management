import { asc } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { requireOwner } from "@/lib/auth";
import { NeuCard, PageHeader, Badge, CardHeader } from "@/components/ui";
import { PaginationBar } from "@/components/PaginationBar";
import { dateShort } from "@/lib/format";
import { DataTable, type Column } from "@/components/DataTable";
import { AddUserButton } from "./AddUserButton";

export const dynamic = "force-dynamic";

const PER_PAGE = 5;

export default async function UsersPage(props: { searchParams?: Promise<{ page?: string }> }) {
  const searchParams = await props.searchParams;
  const currentPage = Math.max(1, Number(searchParams?.page) || 1);

  await requireOwner();

  const rows = await db.select().from(users).orderBy(asc(users.createdAt));

  const totalPages = Math.ceil(rows.length / PER_PAGE);
  const page = rows.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);

  return (
    <>
      <PageHeader
        title="User Management"
        subtitle="Owners and shopkeepers"
        action={<AddUserButton />}
      />

      <NeuCard>
        <CardHeader eyebrow="Access" title="Team Members" />
        <DataTable
          columns={[
            { key: "name", label: "Name", render: (u) => <span className="font-semibold text-on-surface">{u.name}</span> },
            { key: "email", label: "Email", render: (u) => <span className="data-mono text-on-surface-variant">{u.email}</span> },
            { key: "role", label: "Role", render: (u) => <Badge tone={u.role === "owner" ? "warning" : "neutral"}>{u.role}</Badge> },
            { key: "joined", label: "Joined", render: (u) => <span className="text-on-surface-variant">{dateShort(u.createdAt)}</span> },
            { key: "status", label: "Status", className: "text-right", thClassName: "text-right", render: (u) => <Badge tone={u.active ? "success" : "danger"}>{u.active ? "Active" : "Disabled"}</Badge> },
          ]}
          data={page}
          cardTitle="name"
          emptyMessage="No users yet."
          keyExtractor={(u) => String(u.id)}
        />
        <PaginationBar currentPage={currentPage} totalPages={totalPages} basePath="/users" />
      </NeuCard>
    </>
  );
}
