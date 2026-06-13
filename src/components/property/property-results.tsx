import { PropertyAnalysisResult } from "@/lib/calculations/property";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { StatCard } from "@/components/ui/stat-card";
import {
  DollarSign,
  Percent,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CashflowChart } from "@/components/property/cashflow-chart";
import { AreaInsightsPanel } from "@/components/property/area-insights-panel";
import { Badge } from "@/components/ui/badge";
import { AI_DISCLAIMER } from "@/lib/constants";
import type { AreaAnalysis, AreaContext } from "@/lib/validations/schemas";

type PropertyResultsProps = {
  results: PropertyAnalysisResult;
  aiSummary?: string | null;
  aiRating?: string | null;
  areaContext?: AreaContext | null;
  areaAnalysis?: AreaAnalysis | null;
};

export function PropertyResults({
  results,
  aiSummary,
  aiRating,
  areaContext,
  areaAnalysis,
}: PropertyResultsProps) {
  const cashflowPositive = results.monthlyCashFlow >= 0;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Gross Yield"
          value={formatPercent(results.grossYield)}
          icon={Percent}
        />
        <StatCard
          title="Net Yield"
          value={formatPercent(results.netYield)}
          icon={Percent}
        />
        <StatCard
          title="Monthly Cash Flow"
          value={formatCurrency(results.monthlyCashFlow)}
          icon={cashflowPositive ? TrendingUp : TrendingDown}
        />
        <StatCard
          title="Monthly Repayment"
          value={formatCurrency(results.monthlyRepayment)}
          icon={DollarSign}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Cash Flow Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <CashflowChart results={results} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Loan Amount</span>
              <span className="font-medium">
                {formatCurrency(results.loanAmount)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Monthly Income</span>
              <span className="font-medium">
                {formatCurrency(results.monthlyIncome)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Monthly Expenses</span>
              <span className="font-medium">
                {formatCurrency(results.monthlyExpenses)}
              </span>
            </div>
            <div className="flex justify-between border-t pt-3">
              <span className="text-gray-500">Annual Cash Flow</span>
              <span
                className={`font-semibold ${cashflowPositive ? "text-emerald-600" : "text-red-600"}`}
              >
                {formatCurrency(results.annualCashFlow)}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {(aiSummary || aiRating) && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>AI Summary</CardTitle>
            {aiRating && <Badge>{aiRating}</Badge>}
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-700">{aiSummary}</p>
            <p className="mt-4 text-xs text-gray-500">{AI_DISCLAIMER}</p>
          </CardContent>
        </Card>
      )}

      {areaContext && (
        <AreaInsightsPanel areaContext={areaContext} areaAnalysis={areaAnalysis} />
      )}
    </div>
  );
}
