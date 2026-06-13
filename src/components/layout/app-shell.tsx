import { MobileNav, Sidebar } from "@/components/layout/sidebar";
import { SidebarProvider } from "@/components/layout/sidebar-context";
import { TopNav } from "@/components/layout/top-nav";
import { getUser, getProfileName } from "@/lib/supabase/server";

export async function AppShell({ children }: { children: React.ReactNode }) {
  const user = await getUser();
  const fullName = user ? await getProfileName(user.id) : null;

  return (
    <SidebarProvider>
      <div className="flex h-screen overflow-hidden bg-background">
        <Sidebar email={user?.email} fullName={fullName} />
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <TopNav email={user?.email} fullName={fullName} />
          <MobileNav />
          <main className="min-h-0 flex-1 overflow-y-auto p-6">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}
