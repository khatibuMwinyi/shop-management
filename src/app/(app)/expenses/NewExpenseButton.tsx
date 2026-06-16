"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Modal, Field, inputCls, selectCls } from "@/components/Modal";
import { createExpense } from "./actions";

export function NewExpenseButton({
  categories,
}: {
  categories: { id: number; name: string }[];
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();

  function submit(formData: FormData) {
    setError(null);
    start(async () => {
      const res = await createExpense(formData);
      if (res.ok) {
        setOpen(false);
        router.refresh();
      } else {
        setError(res.error ?? "Error");
      }
    });
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="neu-btn-primary rounded-lg px-5 py-3 text-sm font-bold"
      >
        Record Expense
      </button>

      <Modal open={open} onClose={() => setOpen(false)} title="Record Expense">
        <form action={submit} className="flex flex-col gap-4">
          <Field label="Category">
            <select name="categoryId" className={selectCls} defaultValue="">
              <option value="">— none —</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Amount">
              <input name="amount" type="number" step="0.01" min="0" required className={inputCls} placeholder="0.00" />
            </Field>
            <Field label="Date">
              <input name="spentAt" type="date" className={inputCls} />
            </Field>
          </div>

          <Field label="Description">
            <input name="description" className={inputCls} placeholder="What was this for?" />
          </Field>

          {error ? (
            <p className="neu-inset rounded-lg px-4 py-2 text-sm font-medium text-danger">{error}</p>
          ) : null}

          <div className="mt-2 flex justify-end gap-3">
            <button type="button" onClick={() => setOpen(false)} className="neu-btn rounded-lg px-5 py-3 text-sm font-bold text-on-surface-variant">
              Cancel
            </button>
            <button type="submit" disabled={pending} className="neu-btn-primary rounded-lg px-5 py-3 text-sm font-bold disabled:opacity-60">
              {pending ? "Saving…" : "Save Expense"}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
