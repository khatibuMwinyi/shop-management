"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NavIcon } from "./Icon";
import { useSidebar } from "@/lib/sidebar-context";
import type { NavItem } from "@/lib/rbac";

export function Sidebar({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  const { open, close } = useSidebar();

  const nav = (
    <nav className="flex flex-1 flex-col gap-2">
      {items.map((item) => {
        const active =
          pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={close}
            className={`group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
              active
                ? "neu-inset-dark text-primary-container"
                : "text-sidebar-on-variant hover:text-sidebar-on"
            }`}
          >
            <NavIcon name={item.icon} className="h-5 w-5" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:gap-2 lg:rounded-none lg:p-4 lg:overflow-y-auto lg:no-scrollbar neu-raised-dark">
        <div className="mb-4 flex items-center gap-3 px-2 py-3">
          <Image
            src="/logo.png"
            alt="StockPilot logo"
            width={44}
            height={44}
            className="h-11 w-11 rounded-xl object-cover"
          />
          <div className="leading-tight">
            <p className="text-lg font-extrabold tracking-tight text-sidebar-on">
              StockPilot
            </p>
            <p className="label-caps text-sidebar-on-variant">Operations</p>
          </div>
        </div>
        {nav}
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-on-surface/30 backdrop-blur-sm lg:hidden"
          style={{ animation: "fade-in 0.2s ease" }}
          onClick={close}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col gap-2 rounded-none bg-sidebar-base p-4 shadow-2xl transition-transform duration-200 lg:hidden ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mb-4 flex items-center gap-3 px-2 py-3">
          <Image
            src="/logo.png"
            alt="StockPilot logo"
            width={44}
            height={44}
            className="h-11 w-11 rounded-xl object-cover"
          />
          <div className="leading-tight">
            <p className="text-lg font-extrabold tracking-tight text-sidebar-on">
              StockPilot
            </p>
            <p className="label-caps text-sidebar-on-variant">Operations</p>
          </div>
        </div>
        {nav}
      </aside>
    </>
  );
}
