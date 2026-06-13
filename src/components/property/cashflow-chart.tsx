"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PropertyAnalysisResult } from "@/lib/calculations/property";

type CashflowChartProps = {
  results: PropertyAnalysisResult;
};

export function CashflowChart({ results }: CashflowChartProps) {
  const data = [
    { name: "Income", value: Math.round(results.monthlyIncome) },
    { name: "Repayment", value: Math.round(results.monthlyRepayment) },
    { name: "Expenses", value: Math.round(results.monthlyExpenses) },
    {
      name: "Cash Flow",
      value: Math.round(results.monthlyCashFlow),
    },
  ];

  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
        <XAxis dataKey="name" tick={{ fontSize: 12 }} />
        <YAxis tick={{ fontSize: 12 }} />
        <Tooltip formatter={(value) => [`$${value}`, ""]} />
        <Bar dataKey="value" fill="#059669" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
