"use client";

import { AnimatedIcon } from "@/components/ui/animated-icon";
import { MobileUserMenu } from "@/components/layout/mobile-user-menu";
import { LayoutDashboard } from "lucide-react";

type TopNavProps = {
  fullName?: string | null;
  email?: string | null;
};

export function TopNav({ fullName, email }: TopNavProps) {
  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-6">
      <div className="flex items-center gap-3">
        <div className="group">
          <AnimatedIcon icon={LayoutDashboard} className="h-5 w-5 text-primary" />
        </div>
        <div>
          <p className="text-sm text-muted-foreground">Welcome back</p>
          <p className="font-medium text-foreground">
            {fullName || email?.split("@")[0] || "Investor"}
          </p>
        </div>
      </div>
      <MobileUserMenu email={email} fullName={fullName} />
    </header>
  );
}
