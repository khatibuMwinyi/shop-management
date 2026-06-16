"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Modal, Field, inputCls, selectCls } from "@/components/Modal";
import { createProduct } from "./actions";

export function NewProductButton({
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
      const res = await createProduct(formData);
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
        New Product
      </button>

      <Modal open={open} onClose={() => setOpen(false)} title="New Product">
        <form action={submit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="SKU">
              <input name="sku" required className={inputCls} placeholder="BEV-003" />
            </Field>
            <Field label="Barcode (optional)">
              <input name="barcode" className={inputCls} placeholder="890…" />
            </Field>
          </div>

          <Field label="Name">
            <input name="name" required className={inputCls} placeholder="Product name" />
          </Field>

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
            <Field label="Cost Price">
              <input name="costPrice" type="number" step="0.01" min="0" defaultValue="0" className={inputCls} />
            </Field>
            <Field label="Sell Price">
              <input name="sellPrice" type="number" step="0.01" min="0" defaultValue="0" className={inputCls} />
            </Field>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Opening Stock">
              <input name="stockQty" type="number" min="0" defaultValue="0" className={inputCls} />
            </Field>
            <Field label="Reorder Level">
              <input name="reorderLevel" type="number" min="0" defaultValue="0" className={inputCls} />
            </Field>
          </div>

          {error ? (
            <p className="neu-inset rounded-lg px-4 py-2 text-sm font-medium text-danger">{error}</p>
          ) : null}

          <div className="mt-2 flex justify-end gap-3">
            <button type="button" onClick={() => setOpen(false)} className="neu-btn rounded-lg px-5 py-3 text-sm font-bold text-on-surface-variant">
              Cancel
            </button>
            <button type="submit" disabled={pending} className="neu-btn-primary rounded-lg px-5 py-3 text-sm font-bold disabled:opacity-60">
              {pending ? "Saving…" : "Create Product"}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
