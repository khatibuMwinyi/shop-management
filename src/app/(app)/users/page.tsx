import { asc } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { requireOwner } from "@/lib/auth";
import { NeuCard, PageHeader, Badge, CardHeader } from "@/components/ui";
import { dateShort } from "@/lib/format";
import { DataTable, type Column } from "@/components/DataTable";
import { AddUserButton } from "./AddUserButton";

export const dynamic = "force-dynamic";

export default async function UsersPage() {
  await requireOwner();

  const rows = await db.select().from(users).orderBy(asc(users.createdAt));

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
            { key: "status", label: "Status", className: "text-right", render: (u) => <Badge tone={u.active ? "success" : "danger"}>{u.active ? "Active" : "Disabled"}</Badge> },
          ]}
          data={rows}
          cardTitle="name"
          emptyMessage="No users yet."
          keyExtractor={(u) => String(u.id)}
        />
      </NeuCard>
    </>
  );
}
