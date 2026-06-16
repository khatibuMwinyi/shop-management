"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Modal, Field, inputCls, selectCls } from "@/components/Modal";
import { createUser } from "./actions";

export function AddUserButton() {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();

  function submit(formData: FormData) {
    setError(null);
    start(async () => {
      const res = await createUser(formData);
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
        Add User
      </button>

      <Modal open={open} onClose={() => setOpen(false)} title="Add User">
        <form action={submit} className="flex flex-col gap-4">
          <Field label="Full Name">
            <input name="name" required className={inputCls} placeholder="Jane Doe" />
          </Field>
          <Field label="Email">
            <input name="email" type="email" required className={inputCls} placeholder="jane@store.com" />
          </Field>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Password">
              <input name="password" type="password" required minLength={6} className={inputCls} placeholder="min 6 chars" />
            </Field>
            <Field label="Role">
              <select name="role" className={selectCls} defaultValue="shopkeeper">
                <option value="shopkeeper">Shopkeeper</option>
                <option value="owner">Owner</option>
              </select>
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
              {pending ? "Creating…" : "Create User"}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
