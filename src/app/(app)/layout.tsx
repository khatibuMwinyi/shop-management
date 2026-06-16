import { requireUser } from "@/lib/auth";
import { navForRole } from "@/lib/rbac";
import { Sidebar } from "@/components/Sidebar";
import { Topbar } from "@/components/Topbar";
import { SidebarProvider } from "@/lib/sidebar-context";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();
  const items = navForRole(user.role);

  return (
    <SidebarProvider>
      <div className="flex h-dvh bg-surface-base overflow-hidden">
        <Sidebar items={items} />
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar user={user} />
          <main className="flex-1 overflow-y-auto px-4 py-6 md:px-8 md:pb-10 no-scrollbar">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
