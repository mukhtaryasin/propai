"use client";

import type { LucideIcon } from "lucide-react";
import { formatCurrency, formatPercent, cn } from "@/lib/utils";
import type { SavedAnalysis } from "@/lib/property/saved-analysis";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { FileText, Pencil, RefreshCw, Trash2 } from "lucide-react";

type AnalysesTableProps = {
  analyses: SavedAnalysis[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onUpdate: (analysis: SavedAnalysis) => void;
  onRerun: (analysis: SavedAnalysis) => void;
  onDelete: (analysis: SavedAnalysis) => void;
  onViewReport: (reportId: string) => void;
  busyId?: string | null;
};

function formatDate(value: string | null) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-AU", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

const actionButtonClass =
  "transition-colors hover:border-primary/30 hover:bg-primary/10 hover:text-primary";

const deleteButtonClass =
  "transition-colors hover:border-destructive/30 hover:bg-destructive/10 hover:text-destructive";

function ActionIconButton({
  label,
  icon: Icon,
  onClick,
  disabled,
  className,
  iconClassName,
}: {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
  iconClassName?: string;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          size="icon-xs"
          variant="outline"
          disabled={disabled}
          className={className}
          onClick={onClick}
          aria-label={label}
        >
          <Icon className={cn("h-3.5 w-3.5", iconClassName)} />
        </Button>
      </TooltipTrigger>
      <TooltipContent side="top">{label}</TooltipContent>
    </Tooltip>
  );
}

export function AnalysesTable({
  analyses,
  selectedId,
  onSelect,
  onUpdate,
  onRerun,
  onDelete,
  onViewReport,
  busyId,
}: AnalysesTableProps) {
  if (analyses.length === 0) {
    return (
      <div className="border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
        No analyses yet. Create your first property analysis to get started.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto border border-border">
      <table className="w-full min-w-[880px] text-left text-sm">
        <thead className="border-b border-border bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
          <tr>
            <th className="px-4 py-3 font-medium">Property</th>
            <th className="px-4 py-3 font-medium">Location</th>
            <th className="px-4 py-3 font-medium">Price</th>
            <th className="px-4 py-3 font-medium">Gross yield</th>
            <th className="px-4 py-3 font-medium">Cash flow / mo</th>
            <th className="px-4 py-3 font-medium">AI rating</th>
            <th className="px-4 py-3 font-medium">Created</th>
            <th className="px-4 py-3 font-medium text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {analyses.map((row) => {
            const property = row.properties;
            const isBusy = busyId === row.id;
            const isSelected = selectedId === row.id;

            function stopRowClick(event: React.MouseEvent) {
              event.stopPropagation();
            }

            return (
              <tr
                key={row.id}
                onClick={() => onSelect(row.id)}
                className={cn(
                  "group cursor-pointer border-b border-border transition-colors hover:bg-primary/5",
                  isSelected && "bg-primary/10"
                )}
              >
                <td className="px-4 py-3">
                  <span className="font-medium text-primary underline decoration-primary/40 underline-offset-4 transition-colors group-hover:decoration-primary">
                    {property.title}
                  </span>
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {[property.suburb, property.state].filter(Boolean).join(", ") || "—"}
                </td>
                <td className="px-4 py-3">
                  {property.purchase_price != null
                    ? formatCurrency(Number(property.purchase_price))
                    : "—"}
                </td>
                <td className="px-4 py-3">
                  {row.gross_yield != null ? formatPercent(Number(row.gross_yield)) : "—"}
                </td>
                <td className="px-4 py-3">
                  {row.monthly_cash_flow != null ? (
                    <span
                      className={cn(
                        Number(row.monthly_cash_flow) >= 0
                          ? "text-emerald-600"
                          : "text-destructive"
                      )}
                    >
                      {formatCurrency(Number(row.monthly_cash_flow))}
                    </span>
                  ) : (
                    "—"
                  )}
                </td>
                <td className="px-4 py-3">
                  {row.ai_rating ? (
                    <Badge variant="secondary">{row.ai_rating}</Badge>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {formatDate(row.created_at)}
                </td>
                <td className="px-4 py-3" onClick={stopRowClick}>
                  <div className="flex items-center justify-end gap-1">
                    {row.reportId && (
                      <ActionIconButton
                        label="Full report"
                        icon={FileText}
                        disabled={isBusy}
                        className={actionButtonClass}
                        onClick={() => onViewReport(row.reportId!)}
                      />
                    )}
                    <ActionIconButton
                      label="Update"
                      icon={Pencil}
                      disabled={isBusy}
                      className={actionButtonClass}
                      onClick={() => onUpdate(row)}
                    />
                    <ActionIconButton
                      label="Rerun analysis"
                      icon={RefreshCw}
                      disabled={isBusy}
                      className={actionButtonClass}
                      iconClassName={isBusy ? "animate-spin" : undefined}
                      onClick={() => onRerun(row)}
                    />
                    <ActionIconButton
                      label="Delete"
                      icon={Trash2}
                      disabled={isBusy}
                      className={deleteButtonClass}
                      onClick={() => onDelete(row)}
                    />
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
