export type Role = "owner" | "shopkeeper";

export type NavItem = {
  label: string;
  href: string;
  icon: string; // lucide-style key, mapped in Sidebar
  roles: Role[];
};

/** Single source of truth for navigation + route authorization. */
export const NAV: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: "dashboard", roles: ["owner", "shopkeeper"] },
  { label: "POS", href: "/pos", icon: "pos", roles: ["owner", "shopkeeper"] },
  { label: "Products", href: "/products", icon: "products", roles: ["owner", "shopkeeper"] },
  { label: "Inventory", href: "/inventory", icon: "inventory", roles: ["owner", "shopkeeper"] },
  { label: "Purchases", href: "/purchases", icon: "purchases", roles: ["owner", "shopkeeper"] },
  { label: "Sales & Reports", href: "/sales", icon: "reports", roles: ["owner", "shopkeeper"] },
  { label: "Expenses", href: "/expenses", icon: "expenses", roles: ["owner", "shopkeeper"] },
  { label: "User Management", href: "/users", icon: "users", roles: ["owner"] },
  { label: "Audit Logs", href: "/audit", icon: "audit", roles: ["owner"] },
  { label: "Settings", href: "/settings", icon: "settings", roles: ["owner"] },
];

/** Route prefixes only the owner may access. */
export const OWNER_ONLY_PREFIXES = ["/users", "/audit", "/settings"];

export function canAccess(role: Role, pathname: string): boolean {
  if (role === "owner") return true;
  return !OWNER_ONLY_PREFIXES.some((p) => pathname.startsWith(p));
}

export function navForRole(role: Role): NavItem[] {
  return NAV.filter((n) => n.roles.includes(role));
}
