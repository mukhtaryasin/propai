"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { PortfolioForm } from "@/components/portfolio/portfolio-form";
import { PortfolioSummary } from "@/components/portfolio/portfolio-summary";
import { calculatePortfolioMetrics } from "@/lib/calculations/property";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Wallet } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { PortfolioItem } from "@/types/database";
import type { z } from "zod";
import { portfolioFormSchema } from "@/lib/validations/schemas";
import { formatCurrency } from "@/lib/utils";

type PortfolioFormValues = z.infer<typeof portfolioFormSchema>;

export default function PortfolioPage() {
  const supabase = createClient();
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function loadItems() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase
      .from("portfolio_items")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    setItems(data ?? []);
    setLoading(false);
  }

  useEffect(() => {
    loadItems();
  }, []);

  async function handleAdd(values: PortfolioFormValues) {
    setSaving(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      await supabase.from("portfolio_items").insert({
        user_id: user.id,
        name: values.name,
        purchase_price: values.purchasePrice,
        current_value: values.currentValue,
        loan_balance: values.loanBalance,
        weekly_rent: values.weeklyRent,
        monthly_expenses: values.monthlyExpenses,
        purchase_date: values.purchaseDate || null,
      });
      await loadItems();
    } finally {
      setSaving(false);
    }
  }

  const metrics = calculatePortfolioMetrics(
    items.map((i) => ({
      currentValue: i.current_value ?? 0,
      loanBalance: i.loan_balance ?? 0,
      weeklyRent: i.weekly_rent ?? 0,
      monthlyExpenses: i.monthly_expenses ?? 0,
    }))
  );

  const chartData = items.map((i) => ({
    name: i.name,
    value: i.current_value ?? 0,
    equity: (i.current_value ?? 0) - (i.loan_balance ?? 0),
    cashFlow:
      ((i.weekly_rent ?? 0) * 52) / 12 - (i.monthly_expenses ?? 0),
  }));

  if (loading) return <p className="text-gray-500">Loading portfolio...</p>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Portfolio Tracker</h1>
        <p className="text-gray-500">Track properties you already own</p>
      </div>

      {items.length > 0 && (
        <>
          <PortfolioSummary {...metrics} />
          <Card>
            <CardHeader>
              <CardTitle>Portfolio Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v) => formatCurrency(Number(v))} />
                  <Bar dataKey="value" fill="#059669" name="Value" />
                  <Bar dataKey="equity" fill="#6366f1" name="Equity" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </>
      )}

      <PortfolioForm onSubmit={handleAdd} isSubmitting={saving} />

      {items.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title="No portfolio properties"
          description="Add a property you own to start tracking equity and cash flow."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((item) => (
            <Card key={item.id}>
              <CardHeader>
                <CardTitle className="text-base">{item.name}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm space-y-1">
                <p>Value: {formatCurrency(item.current_value ?? 0)}</p>
                <p>Equity: {formatCurrency((item.current_value ?? 0) - (item.loan_balance ?? 0))}</p>
                <p>Loan: {formatCurrency(item.loan_balance ?? 0)}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
