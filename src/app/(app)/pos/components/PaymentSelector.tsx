"use client";

import type { PaymentMethod } from "../types";

const METHODS: PaymentMethod[] = ["cash", "card", "mobile", "other"];

type Props = {
  value: PaymentMethod;
  onChange: (method: PaymentMethod) => void;
};

export function PaymentSelector({ value, onChange }: Props) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
      {METHODS.map((m) => (
        <button
          key={m}
          onClick={() => onChange(m)}
          className={`rounded-lg py-2 text-xs font-bold capitalize transition ${
            value === m
              ? "neu-inset bg-primary text-on-primary"
              : "neu-btn text-on-surface-variant"
          }`}
        >
          {m}
        </button>
      ))}
    </div>
  );
}
