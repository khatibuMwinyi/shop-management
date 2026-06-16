"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { Modal, Field, inputCls, selectCls } from "@/components/Modal";
import { money } from "@/lib/format";
import { createPurchase } from "./actions";

type Product = { id: string; name: string; sku: string; cost: number };
type Supplier = { id: string; name: string };
type Line = { productId: string; qty: number; unitCost: number };

export function NewPurchaseButton({
  products,
  suppliers,
}: {
  products: Product[];
  suppliers: Supplier[];
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();

  const [supplierId, setSupplierId] = useState("");
  const [newSupplier, setNewSupplier] = useState("");
  const [receive, setReceive] = useState(true);
  const [lines, setLines] = useState<Line[]>([]);

  function reset() {
    setSupplierId("");
    setNewSupplier("");
    setReceive(true);
    setLines([]);
    setError(null);
  }

  function addLine() {
    if (products.length === 0) return;
    const p = products[0];
    setLines((l) => [...l, { productId: p.id, qty: 1, unitCost: p.cost }]);
  }

  function update(i: number, patch: Partial<Line>) {
    setLines((l) => l.map((ln, idx) => (idx === i ? { ...ln, ...patch } : ln)));
  }

  const total = lines.reduce((s, l) => s + l.qty * l.unitCost, 0);

  function submit() {
    setError(null);
    if (lines.length === 0) {
      setError("Add at least one line item.");
      return;
    }
    start(async () => {
      const res = await createPurchase({
        supplierId: supplierId || undefined,
        newSupplier: newSupplier || undefined,
        receive,
        items: lines,
      });
      if (res.ok) {
        setOpen(false);
        reset();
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
        New Purchase
      </button>

      <Modal open={open} onClose={() => setOpen(false)} title="New Purchase">
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Supplier">
              <select
                className={selectCls}
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
              >
                <option value="">— select —</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="…or new supplier">
              <input
                className={inputCls}
                value={newSupplier}
                onChange={(e) => setNewSupplier(e.target.value)}
                placeholder="Supplier name"
                disabled={!!supplierId}
              />
            </Field>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="label-caps text-on-surface-variant">Line Items</span>
              <button
                type="button"
                onClick={addLine}
                className="neu-btn flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-bold"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>

            {lines.length === 0 ? (
              <p className="neu-inset rounded-lg px-4 py-3 text-sm text-on-surface-variant">
                No items yet.
              </p>
            ) : (
              <div className="flex max-h-56 flex-col gap-2 overflow-y-auto no-scrollbar">
                {lines.map((l, i) => (
                  <div key={i} className="neu-raised-sm relative rounded-lg p-2">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-2">
                      <select
                        className={`${selectCls} h-9 w-full sm:flex-1`}
                        value={l.productId}
                        onChange={(e) => {
                          const p = products.find((x) => x.id === e.target.value)!;
                          update(i, { productId: p.id, unitCost: p.cost });
                        }}
                      >
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                      <div className="flex gap-2">
                        <input
                          type="number"
                          min="1"
                          value={l.qty}
                          onChange={(e) => update(i, { qty: Math.max(1, Number(e.target.value) || 1) })}
                          className={`${inputCls} h-9 flex-1 text-right sm:w-16`}
                          title="Qty"
                        />
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={l.unitCost}
                          onChange={(e) => update(i, { unitCost: Math.max(0, Number(e.target.value) || 0) })}
                          className={`${inputCls} h-9 flex-1 text-right sm:w-24`}
                          title="Unit cost"
                        />
                        <button
                          type="button"
                          onClick={() => setLines((ls) => ls.filter((_, idx) => idx !== i))}
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-danger"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <label className="flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={receive}
              onChange={(e) => setReceive(e.target.checked)}
              className="h-4 w-4"
            />
            <span className="text-on-surface-variant">
              Mark received now (adds stock immediately)
            </span>
          </label>

          <div className="flex items-center justify-between border-t border-outline-variant/40 pt-3">
            <span className="font-semibold">Total</span>
            <span className="data-mono text-lg font-bold text-primary">{money(total)}</span>
          </div>

          {error ? (
            <p className="neu-inset rounded-lg px-4 py-2 text-sm font-medium text-danger">{error}</p>
          ) : null}

          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setOpen(false)} className="neu-btn rounded-lg px-5 py-3 text-sm font-bold text-on-surface-variant">
              Cancel
            </button>
            <button onClick={submit} disabled={pending} className="neu-btn-primary rounded-lg px-5 py-3 text-sm font-bold disabled:opacity-60">
              {pending ? "Saving…" : "Record Purchase"}
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}
