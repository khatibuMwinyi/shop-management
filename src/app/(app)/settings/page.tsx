import { eq } from "drizzle-orm";
import { db } from "@/db";
import { settings } from "@/db/schema";
import { requireOwner } from "@/lib/auth";
import { NeuCard, PageHeader, CardHeader } from "@/components/ui";
import { saveSettings } from "./actions";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  await requireOwner();
  const [cfg] = await db.select().from(settings).where(eq(settings.id, 1)).limit(1);

  return (
    <>
      <PageHeader title="Settings" subtitle="Store configuration" />

      <NeuCard className="max-w-xl">
        <CardHeader eyebrow="Configuration" title="Store Details" />
        <form action={saveSettings} className="flex flex-col gap-5">
          <label className="flex flex-col gap-2">
            <span className="label-caps text-on-surface-variant">Shop Name</span>
            <input
              name="shopName"
              defaultValue={cfg?.shopName ?? "StockPilot"}
              className="neu-inset h-12 rounded-lg px-4 text-sm outline-none"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-2">
              <span className="label-caps text-on-surface-variant">Currency</span>
              <input
                name="currency"
                defaultValue={cfg?.currency ?? "TZS"}
                maxLength={8}
                className="neu-inset h-12 rounded-lg px-4 text-sm uppercase outline-none"
              />
            </label>
            <label className="flex flex-col gap-2">
              <span className="label-caps text-on-surface-variant">Tax Rate (%)</span>
              <input
                name="taxRate"
                type="number"
                step="0.01"
                min="0"
                defaultValue={cfg?.taxRate ?? "0"}
                className="neu-inset h-12 rounded-lg px-4 text-right data-mono outline-none"
              />
            </label>
          </div>

          <button
            type="submit"
            className="neu-btn-primary mt-2 h-12 self-start rounded-lg px-8 text-sm font-bold"
          >
            Save Changes
          </button>
        </form>
      </NeuCard>
    </>
  );
}
