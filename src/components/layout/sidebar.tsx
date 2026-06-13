"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Building2,
  ChevronLeft,
  ChevronRight,
  FileText,
  GitCompare,
  Home,
  LayoutDashboard,
  MapPin,
  Star,
  Wallet,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { AnimatedIcon } from "@/components/ui/animated-icon";
import { useSidebar } from "@/components/layout/sidebar-context";
import { SidebarUserMenu } from "@/components/layout/sidebar-user-menu";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/analyzer", label: "Analyzer", icon: BarChart3 },
  { href: "/suburbs", label: "Suburbs", icon: MapPin },
  { href: "/compare", label: "Compare", icon: GitCompare },
  { href: "/reports", label: "Reports", icon: FileText },
  { href: "/portfolio", label: "Portfolio", icon: Wallet },
  { href: "/watchlist", label: "Watchlist", icon: Star },
];

type SidebarProps = {
  email?: string | null;
  fullName?: string | null;
};

export function Sidebar({ email, fullName }: SidebarProps) {
  const pathname = usePathname();
  const { collapsed, toggle } = useSidebar();

  return (
    <aside
      className={cn(
        "hidden h-screen shrink-0 flex-col overflow-hidden border-r border-border bg-card transition-[width] duration-200 lg:flex",
        collapsed ? "w-[4.5rem]" : "w-64"
      )}
    >
      <div
        className={cn(
          "flex h-16 items-center border-b border-border",
          collapsed ? "justify-center px-2" : "justify-between px-4"
        )}
      >
        <Link
          href="/dashboard"
          className={cn("group flex items-center gap-2 font-semibold text-foreground", collapsed && "justify-center")}
          title="PropPilot AI"
        >
          <AnimatedIcon icon={Building2} className="h-6 w-6 text-primary" />
          {!collapsed && <span>PropPilot AI</span>}
        </Link>
        {!collapsed && (
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            className="group"
            onClick={toggle}
            aria-label="Collapse sidebar"
          >
            <AnimatedIcon icon={ChevronLeft} className="h-4 w-4" />
          </Button>
        )}
      </div>

      {collapsed && (
        <div className="flex justify-center border-b border-border py-2">
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            className="group"
            onClick={toggle}
            aria-label="Expand sidebar"
          >
            <AnimatedIcon icon={ChevronRight} className="h-4 w-4" />
          </Button>
        </div>
      )}

      <nav className="flex min-h-0 flex-1 flex-col gap-1 overflow-hidden p-2">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              prefetch
              title={collapsed ? label : undefined}
              className={cn(
                "group flex items-center rounded-none py-2.5 text-base font-medium transition-colors",
                collapsed ? "justify-center px-2" : "gap-3 px-3",
                active
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <AnimatedIcon icon={Icon} className="h-4 w-4" />
              {!collapsed && <span>{label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto border-t border-border p-2">
        <SidebarUserMenu email={email} fullName={fullName} />
      </div>
    </aside>
  );
}

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="flex shrink-0 gap-1 overflow-x-auto border-b border-border bg-card px-4 py-2 lg:hidden">
      {navItems.slice(0, 5).map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          prefetch
          className={cn(
            "group flex shrink-0 items-center gap-1.5 rounded-none px-3 py-1.5 text-xs font-medium",
            pathname.startsWith(href)
              ? "bg-primary/10 text-primary"
              : "text-muted-foreground"
          )}
        >
          <AnimatedIcon icon={Icon} className="h-3.5 w-3.5" />
          {label}
        </Link>
      ))}
    </nav>
  );
}

export function LandingNav() {
  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="group flex items-center gap-2 font-semibold">
          <AnimatedIcon icon={Home} className="h-5 w-5 text-primary" />
          PropPilot AI
        </Link>
        <div className="flex items-center gap-3">
          <Button variant="ghost" asChild>
            <Link href="/login">Sign in</Link>
          </Button>
          <Button asChild>
            <Link href="/signup">Start Free</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
