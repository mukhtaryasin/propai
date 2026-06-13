"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { AU_STATES } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { GoogleMap } from "@/components/maps/google-map";
import { PlaceAutocomplete } from "@/components/maps/place-autocomplete";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { Percent, TrendingUp, Users, Home } from "lucide-react";

export default function SuburbsPage() {
  const supabase = createClient();
  const [suburb, setSuburb] = useState("");
  const [state, setState] = useState("NSW");
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [report, setReport] = useState<{
    ai_summary: string;
    median_house_price: number;
    median_unit_price: number;
    gross_yield: number;
    vacancy_rate: number;
    population_growth: number;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleResearch(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const placeholder = {
        user_id: user.id,
        suburb,
        state,
        median_house_price: 920000,
        median_unit_price: 580000,
        gross_yield: 3.8,
        vacancy_rate: 1.9,
        population_growth: 2.1,
        latitude: lat,
        longitude: lng,
        ai_summary: `${suburb}, ${state} is well-suited for families seeking amenity-rich suburbs with steady rental demand. Growth potential is moderate with infrastructure supporting long-term appeal. Best for rental yield in unit stock; houses carry higher entry prices. Risk notes: monitor oversupply in new apartment developments and interest rate impacts on investor demand.`,
        nearby_schools: [{ name: "Local Primary School", distance: "800m" }],
        nearby_transport: [{ name: "Train Station", distance: "1.2km" }],
        nearby_shops: [{ name: "Shopping Centre", distance: "2km" }],
      };

      const { data } = await supabase
        .from("suburb_reports")
        .insert(placeholder)
        .select()
        .single();

      if (data) setReport(data);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Suburb Research</h1>
        <p className="text-gray-500">Research Australian suburbs and amenities</p>
      </div>

      <Card className="overflow-visible">
        <CardHeader>
          <CardTitle>Search Suburb</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleResearch} className="grid gap-4 md:grid-cols-3">
            <div className="relative z-10 space-y-2 md:col-span-2">
              <Label>Suburb</Label>
              <PlaceAutocomplete
                mode="geocode"
                value={suburb}
                onChange={setSuburb}
                onPlaceSelect={(p) => {
                  if (p.suburb) setSuburb(p.suburb);
                  if (p.state) setState(p.state);
                  setLat(p.lat ?? null);
                  setLng(p.lng ?? null);
                }}
                placeholder="Start typing a suburb or address..."
              />
            </div>
            <div className="space-y-2">
              <Label>State</Label>
              <select
                className="flex h-10 w-full rounded-lg border border-gray-200 px-3 text-sm"
                value={state}
                onChange={(e) => setState(e.target.value)}
              >
                {AU_STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <Button type="submit" disabled={loading || !suburb}>
              {loading ? "Researching..." : "Research Suburb"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <GoogleMap latitude={lat} longitude={lng} label={suburb} />

      {report && (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Median House Price"
              value={formatCurrency(report.median_house_price)}
              icon={Home}
            />
            <StatCard
              title="Median Unit Price"
              value={formatCurrency(report.median_unit_price)}
              icon={Home}
            />
            <StatCard
              title="Gross Yield"
              value={formatPercent(report.gross_yield)}
              icon={Percent}
            />
            <StatCard
              title="Vacancy Rate"
              value={formatPercent(report.vacancy_rate)}
              icon={Users}
            />
          </div>
          <Card>
            <CardHeader>
              <CardTitle>AI Suburb Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-700">{report.ai_summary}</p>
              <div className="mt-4 grid gap-2 text-sm md:grid-cols-3">
                <p><strong>Best for families:</strong> Good schools and parks nearby</p>
                <p><strong>Best for rental yield:</strong> Unit stock near transport</p>
                <p><strong>Growth potential:</strong> {formatPercent(report.population_growth)} population growth</p>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
