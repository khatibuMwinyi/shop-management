"use client";

import { Search } from "lucide-react";
import { forwardRef } from "react";

type Props = {
  value: string;
  onChange: (value: string) => void;
};

export const SearchBar = forwardRef<HTMLInputElement, Props>(function SearchBar({ value, onChange }, ref) {
  return (
    <div className="neu-inset flex h-12 flex-1 items-center gap-3 rounded-full px-5">
      <Search className="h-4 w-4 shrink-0 text-on-surface-variant" />
      <input
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search products or scan barcode…"
        className="w-full bg-transparent text-sm outline-none placeholder:text-on-surface-variant"
      />
      <span className="flex shrink-0 items-center gap-1.5 text-xs text-on-surface-variant">
        <span className="inline-block h-2 w-2 rounded-full bg-success motion-safe:animate-pulse" />
        Scanner Ready
      </span>
    </div>
  );
});
