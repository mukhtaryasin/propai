"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

type ReportBackButtonProps = {
  href: string;
  label: string;
};

export function ReportBackButton({ href, label }: ReportBackButtonProps) {
  return (
    <Button
      variant="outline"
      size="sm"
      asChild
      className="transition-colors hover:border-primary/30 hover:bg-primary/10 hover:text-primary"
    >
      <Link href={href}>
        <ArrowLeft className="h-4 w-4" />
        {label}
      </Link>
    </Button>
  );
}
