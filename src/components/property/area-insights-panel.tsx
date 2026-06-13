import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { AreaTrendCharts } from "@/components/property/area-trend-charts";
import { NearbyAmenities } from "@/components/property/nearby-amenities";
import type { AreaAnalysis, AreaContext } from "@/lib/validations/schemas";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { AI_DISCLAIMER } from "@/lib/constants";
import { Home, Percent, TrendingUp, Users } from "lucide-react";

type AreaInsightsPanelProps = {
  areaContext: AreaContext;
  areaAnalysis?: AreaAnalysis | null;
};

export function AreaInsightsPanel({
  areaContext,
  areaAnalysis,
}: AreaInsightsPanelProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold">
          Area insights — {areaContext.suburb}, {areaContext.state}
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">{areaContext.dataSourceNote}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Suburb median"
          value={formatCurrency(areaContext.currentMedianPrice)}
          icon={Home}
        />
        <StatCard
          title="5-year growth"
          value={formatPercent(areaContext.fiveYearGrowthPct)}
          icon={TrendingUp}
        />
        <StatCard
          title="Est. vacancy"
          value={formatPercent(areaContext.vacancyRateEstimate)}
          icon={Users}
        />
        <StatCard
          title="Population growth"
          value={formatPercent(areaContext.populationGrowthPct)}
          icon={Percent}
        />
      </div>

      <AreaTrendCharts areaContext={areaContext} />

      <div>
        <h4 className="mb-3 text-base font-semibold">Nearby amenities</h4>
        <NearbyAmenities nearby={areaContext.nearby} />
      </div>

      {areaAnalysis && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>AI area analysis</CardTitle>
            <Badge variant="secondary">
              Lifestyle {areaAnalysis.lifestyle_score}/10
            </Badge>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <p>{areaAnalysis.summary}</p>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <p className="mb-1 font-medium">Investment outlook</p>
                <p className="text-muted-foreground">{areaAnalysis.investment_outlook}</p>
              </div>
              <div>
                <p className="mb-1 font-medium">Rental market</p>
                <p className="text-muted-foreground">{areaAnalysis.rental_market}</p>
              </div>
              <div>
                <p className="mb-1 font-medium">Family appeal</p>
                <p className="text-muted-foreground">{areaAnalysis.family_appeal}</p>
              </div>
            </div>
            <ListBlock title="Location highlights" items={areaAnalysis.location_highlights} />
            <ListBlock title="Amenity insights" items={areaAnalysis.amenity_insights} />
            <p className="text-xs text-muted-foreground">{AI_DISCLAIMER}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function ListBlock({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div>
      <p className="mb-2 font-medium">{title}</p>
      <ul className="space-y-1 text-muted-foreground">
        {items.map((item) => (
          <li key={item}>• {item}</li>
        ))}
      </ul>
    </div>
  );
}
