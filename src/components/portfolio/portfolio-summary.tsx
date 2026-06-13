import { formatCurrency } from "@/lib/utils";
import { StatCard } from "@/components/ui/stat-card";
import { DollarSign, TrendingUp, Wallet } from "lucide-react";

type PortfolioSummaryProps = {
  totalValue: number;
  totalDebt: number;
  totalEquity: number;
  monthlyCashFlow: number;
};

export function PortfolioSummary({
  totalValue,
  totalDebt,
  totalEquity,
  monthlyCashFlow,
}: PortfolioSummaryProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <StatCard
        title="Portfolio Value"
        value={formatCurrency(totalValue)}
        icon={Wallet}
      />
      <StatCard
        title="Total Debt"
        value={formatCurrency(totalDebt)}
        icon={DollarSign}
      />
      <StatCard
        title="Total Equity"
        value={formatCurrency(totalEquity)}
        icon={TrendingUp}
      />
      <StatCard
        title="Monthly Cash Flow"
        value={formatCurrency(monthlyCashFlow)}
        icon={DollarSign}
      />
    </div>
  );
}
