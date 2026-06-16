"use client";

import { Search, LogOut, Bell, Menu } from "lucide-react";
import { logout } from "@/lib/actions";
import { useSidebar } from "@/lib/sidebar-context";
import type { SessionPayload } from "@/lib/session";

export function Topbar({ user }: { user: SessionPayload }) {
  const { toggle } = useSidebar();
  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <header className="flex items-center gap-4 border-b border-outline-variant/40 bg-surface-container-low px-4 py-4 md:px-8 md:py-5 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
      <button
        className="lg:hidden flex h-11 w-11 items-center justify-center rounded-xl neu-btn text-on-surface-variant"
        onClick={toggle}
        aria-label="Toggle sidebar"
      >
        <Menu className="h-5 w-5" />
      </button>
      <div className="neu-inset flex h-11 max-w-md flex-1 items-center gap-3 rounded-full px-5">
        <Search className="h-4 w-4 text-on-surface-variant" />
        <input
          type="search"
          placeholder="Search products, sales, customers…"
          className="w-full bg-transparent text-sm text-on-surface outline-none placeholder:text-on-surface-variant"
        />
      </div>

      <div className="ml-auto flex items-center gap-4">
        <button
          className="neu-btn flex h-11 w-11 items-center justify-center rounded-xl text-on-surface-variant"
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="neu-raised flex h-11 w-11 items-center justify-center rounded-full text-sm font-bold text-primary">
            {initials}
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold text-on-surface">{user.name}</p>
            <p className="label-caps text-on-surface-variant">{user.role}</p>
          </div>
        </div>

        <form action={logout}>
          <button
            type="submit"
            className="neu-btn flex h-11 w-11 items-center justify-center rounded-xl text-on-surface-variant"
            aria-label="Log out"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </form>
      </div>
    </header>
  );
}
