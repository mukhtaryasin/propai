"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { Plus, X } from "lucide-react";

type CompareItem = {
  name: string;
  price: number;
  rent: number;
  yield: number;
  cashFlow: number;
  growthNotes: string;
  riskNotes: string;
  amenities: string;
  recommendation: string;
};

const emptyItem = (): CompareItem => ({
  name: "",
  price: 750000,
  rent: 650,
  yield: 4.5,
  cashFlow: -800,
  growthNotes: "Moderate growth",
  riskNotes: "Standard market risks",
  amenities: "Schools, transport, shops",
  recommendation: "Moderate",
});

export default function ComparePage() {
  const supabase = createClient();
  const [items, setItems] = useState<CompareItem[]>([emptyItem()]);
  const [generating, setGenerating] = useState(false);

  function addItem() {
    if (items.length < 3) setItems([...items, emptyItem()]);
  }

  function removeItem(index: number) {
    setItems(items.filter((_, i) => i !== index));
  }

  function updateItem(index: number, field: keyof CompareItem, value: string | number) {
    const updated = [...items];
    updated[index] = { ...updated[index], [field]: value };
    setItems(updated);
  }

  async function generateComparisonReport() {
    setGenerating(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      await supabase.from("ai_reports").insert({
        user_id: user.id,
        title: `Comparison — ${items.map((i) => i.name).join(" vs ")}`,
        report_type: "comparison",
        content: { items },
        summary: `Comparison of ${items.length} locations. Top recommendation: ${items[0]?.name || "N/A"}.`,
      });
      alert("Comparison report saved to Reports.");
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Compare</h1>
          <p className="text-gray-500">Compare up to 3 suburbs or properties</p>
        </div>
        {items.length < 3 && (
          <Button variant="secondary" onClick={addItem}>
            <Plus className="mr-2 h-4 w-4" />
            Add Item
          </Button>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {items.map((item, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Item {index + 1}</CardTitle>
              {items.length > 1 && (
                <Button variant="ghost" size="icon" onClick={() => removeItem(index)}>
                  <X className="h-4 w-4" />
                </Button>
              )}
            </CardHeader>
            <CardContent className="space-y-3">
              <Input
                placeholder="Name"
                value={item.name}
                onChange={(e) => updateItem(index, "name", e.target.value)}
              />
              <Input
                type="number"
                placeholder="Price"
                value={item.price}
                onChange={(e) => updateItem(index, "price", Number(e.target.value))}
              />
              <Input
                type="number"
                placeholder="Weekly rent"
                value={item.rent}
                onChange={(e) => updateItem(index, "rent", Number(e.target.value))}
              />
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Comparison Table</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left">
                <th className="pb-2 pr-4">Metric</th>
                {items.map((item, i) => (
                  <th key={i} className="pb-2 pr-4">{item.name || `Item ${i + 1}`}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                { label: "Price", key: "price" as const, fmt: formatCurrency },
                { label: "Weekly Rent", key: "rent" as const, fmt: (v: number) => `$${v}` },
                { label: "Yield", key: "yield" as const, fmt: formatPercent },
                { label: "Cash Flow/mo", key: "cashFlow" as const, fmt: formatCurrency },
              ].map(({ label, key, fmt }) => (
                <tr key={key} className="border-b">
                  <td className="py-2 pr-4 font-medium">{label}</td>
                  {items.map((item, i) => (
                    <td key={i} className="py-2 pr-4">{fmt(item[key])}</td>
                  ))}
                </tr>
              ))}
              <tr className="border-b">
                <td className="py-2 pr-4 font-medium">AI Recommendation</td>
                {items.map((item, i) => (
                  <td key={i} className="py-2 pr-4">
                    <Badge>{item.recommendation}</Badge>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Button onClick={generateComparisonReport} disabled={generating}>
        {generating ? "Generating..." : "Generate Comparison Report"}
      </Button>
    </div>
  );
}
