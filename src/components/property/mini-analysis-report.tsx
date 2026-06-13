"use client";

import Link from "next/link";
import { Bath, Bed, Car, ExternalLink, FileText } from "lucide-react";
import {
  analysisToResult,
  type SavedAnalysis,
} from "@/lib/property/saved-analysis";
import { CashflowChart } from "@/components/property/cashflow-chart";
import { AreaTrendCharts } from "@/components/property/area-trend-charts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { formatCurrency, formatPercent } from "@/lib/utils";
import type { PropertyReportContent } from "@/lib/validations/schemas";
import { DollarSign, Percent, TrendingDown, TrendingUp } from "lucide-react";

type MiniAnalysisReportProps = {
  analysis: SavedAnalysis;
  reportContent: PropertyReportContent | null;
  onViewFullReport?: (reportId: string) => void;
};

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-sm">
      <span className="text-muted-foreground">{label}</span>
      <p className="font-medium">{value}</p>
    </div>
  );
}

export function MiniAnalysisReport({
  analysis,
  reportContent,
  onViewFullReport,
}: MiniAnalysisReportProps) {
  const property = analysis.properties;
  const results = analysisToResult(analysis, property);
  const cashflowPositive = results.monthlyCashFlow >= 0;

  return (
    <div className="space-y-6 border border-border bg-card p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge variant="outline">Mini report</Badge>
            {analysis.ai_rating ? (
              <Badge variant="secondary">{analysis.ai_rating}</Badge>
            ) : null}
          </div>
          <h2 className="text-xl font-semibold">{property.title}</h2>
          <p className="text-sm text-muted-foreground">
            {[property.address, property.suburb, property.state]
              .filter(Boolean)
              .join(", ")}
          </p>
        </div>
        {analysis.reportId && (
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              size="sm"
              className="transition-colors hover:bg-primary hover:text-primary-foreground"
              onClick={() => onViewFullReport?.(analysis.reportId!)}
            >
              <FileText className="mr-2 h-4 w-4" />
              Full report
            </Button>
            <Button
              variant="outline"
              size="sm"
              asChild
              className="transition-colors hover:border-primary/30 hover:bg-primary/10 hover:text-primary"
            >
              <Link href={`/reports/${analysis.reportId}?from=analyzer`}>
                <ExternalLink className="mr-2 h-4 w-4" />
                Open report page
              </Link>
            </Button>
          </div>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DetailItem
          label="Price"
          value={
            property.purchase_price != null
              ? formatCurrency(Number(property.purchase_price))
              : "—"
          }
        />
        <DetailItem
          label="Rent estimate"
          value={
            property.weekly_rent != null
              ? `${formatCurrency(Number(property.weekly_rent))}/wk`
              : "—"
          }
        />
        <DetailItem
          label="Council rates"
          value={
            property.council_rates_annual != null
              ? `${formatCurrency(Number(property.council_rates_annual))}/yr`
              : "—"
          }
        />
        <DetailItem
          label="Strata / body corp"
          value={
            property.strata_annual != null
              ? `${formatCurrency(Number(property.strata_annual))}/yr`
              : "—"
          }
        />
      </div>

      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
        {property.bedrooms != null && (
          <span className="inline-flex items-center gap-1.5">
            <Bed className="h-4 w-4" />
            {property.bedrooms} bed
          </span>
        )}
        {property.bathrooms != null && (
          <span className="inline-flex items-center gap-1.5">
            <Bath className="h-4 w-4" />
            {property.bathrooms} bath
          </span>
        )}
        {property.car_spaces != null && (
          <span className="inline-flex items-center gap-1.5">
            <Car className="h-4 w-4" />
            {property.car_spaces} car
          </span>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Gross yield" value={formatPercent(results.grossYield)} icon={Percent} />
        <StatCard title="Net yield" value={formatPercent(results.netYield)} icon={Percent} />
        <StatCard
          title="Monthly cash flow"
          value={formatCurrency(results.monthlyCashFlow)}
          icon={cashflowPositive ? TrendingUp : TrendingDown}
        />
        <StatCard
          title="Monthly repayment"
          value={formatCurrency(results.monthlyRepayment)}
          icon={DollarSign}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Cash flow</CardTitle>
          </CardHeader>
          <CardContent>
            <CashflowChart results={results} />
          </CardContent>
        </Card>
        {analysis.ai_summary && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">AI snapshot</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{analysis.ai_summary}</p>
            </CardContent>
          </Card>
        )}
      </div>

      {reportContent?.area_context && (
        <div className="space-y-3">
          <h3 className="text-base font-semibold">Area trends</h3>
          <AreaTrendCharts areaContext={reportContent.area_context} />
        </div>
      )}
    </div>
  );
}
