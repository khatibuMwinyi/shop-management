import {
  LayoutDashboard,
  ScanLine,
  Package,
  Boxes,
  Truck,
  BarChart3,
  Receipt,
  Users,
  ScrollText,
  Settings,
  type LucideIcon,
} from "lucide-react";

const MAP: Record<string, LucideIcon> = {
  dashboard: LayoutDashboard,
  pos: ScanLine,
  products: Package,
  inventory: Boxes,
  purchases: Truck,
  reports: BarChart3,
  expenses: Receipt,
  users: Users,
  audit: ScrollText,
  settings: Settings,
};

export function NavIcon({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const Cmp = MAP[name] ?? LayoutDashboard;
  return <Cmp className={className} strokeWidth={2} />;
}
