"use client";

import { Line, LineChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AreaContext } from "@/lib/validations/schemas";
import { formatCurrency } from "@/lib/utils";

const priceChartConfig = {
  medianPrice: {
    label: "Median price",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

const indexChartConfig = {
  popularityIndex: {
    label: "Popularity",
    color: "var(--chart-2)",
  },
  rentalDemandIndex: {
    label: "Rental demand",
    color: "var(--chart-3)",
  },
} satisfies ChartConfig;

const marketChartConfig = {
  daysOnMarket: {
    label: "Days on market",
    color: "var(--chart-4)",
  },
  priceGrowthPct: {
    label: "Price growth %",
    color: "var(--chart-5)",
  },
} satisfies ChartConfig;

type AreaTrendChartsProps = {
  areaContext: AreaContext;
};

export function AreaTrendCharts({ areaContext }: AreaTrendChartsProps) {
  const chartData = areaContext.yearlyMetrics.map((metric) => ({
    year: String(metric.year),
    medianPrice: metric.medianPrice,
    popularityIndex: metric.popularityIndex,
    rentalDemandIndex: metric.rentalDemandIndex,
    daysOnMarket: metric.daysOnMarket,
    priceGrowthPct: metric.priceGrowthPct,
  }));

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Median home sale price history</CardTitle>
        </CardHeader>
        <CardContent>
          <ChartContainer config={priceChartConfig} className="h-[240px] w-full">
            <LineChart data={chartData} margin={{ left: 8, right: 8 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="year" tickLine={false} axisLine={false} />
              <YAxis
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `$${Math.round(Number(value) / 1000)}k`}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    formatter={(value) => formatCurrency(Number(value))}
                  />
                }
              />
              <Line
                type="monotone"
                dataKey="medianPrice"
                stroke="var(--color-medianPrice)"
                strokeWidth={2}
                dot={{ r: 3 }}
              />
            </LineChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Area popularity & rental demand</CardTitle>
        </CardHeader>
        <CardContent>
          <ChartContainer config={indexChartConfig} className="h-[240px] w-full">
            <LineChart data={chartData} margin={{ left: 8, right: 8 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="year" tickLine={false} axisLine={false} />
              <YAxis tickLine={false} axisLine={false} domain={[0, 100]} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Line
                type="monotone"
                dataKey="popularityIndex"
                stroke="var(--color-popularityIndex)"
                strokeWidth={2}
                dot={{ r: 3 }}
              />
              <Line
                type="monotone"
                dataKey="rentalDemandIndex"
                stroke="var(--color-rentalDemandIndex)"
                strokeWidth={2}
                dot={{ r: 3 }}
              />
            </LineChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="text-base">Investment market signals</CardTitle>
        </CardHeader>
        <CardContent>
          <ChartContainer config={marketChartConfig} className="h-[240px] w-full">
            <LineChart data={chartData} margin={{ left: 8, right: 8 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="year" tickLine={false} axisLine={false} />
              <YAxis yAxisId="left" tickLine={false} axisLine={false} />
              <YAxis
                yAxisId="right"
                orientation="right"
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `${value}%`}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="daysOnMarket"
                stroke="var(--color-daysOnMarket)"
                strokeWidth={2}
                dot={{ r: 3 }}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="priceGrowthPct"
                stroke="var(--color-priceGrowthPct)"
                strokeWidth={2}
                dot={{ r: 3 }}
              />
            </LineChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
}
