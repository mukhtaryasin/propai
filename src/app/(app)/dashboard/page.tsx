import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { StatCard } from "@/components/ui/stat-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ReportCard } from "@/components/reports/report-card";
import { formatCurrency } from "@/lib/utils";
import {
  BarChart3,
  FileText,
  GitCompare,
  MapPin,
  Settings,
  Star,
  Wallet,
} from "lucide-react";
import { AnimatedIcon } from "@/components/ui/animated-icon";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [
    { count: propertyCount },
    { count: reportCount },
    { count: watchlistCount },
    { data: recentReports },
    { data: recentProperties },
    { data: analyses },
  ] = await Promise.all([
    supabase
      .from("properties")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user!.id),
    supabase
      .from("ai_reports")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user!.id),
    supabase
      .from("watchlists")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user!.id),
    supabase
      .from("ai_reports")
      .select("*")
      .eq("user_id", user!.id)
      .order("created_at", { ascending: false })
      .limit(3),
    supabase
      .from("properties")
      .select("*")
      .eq("user_id", user!.id)
      .order("created_at", { ascending: false })
      .limit(3),
    supabase
      .from("property_analyses")
      .select("monthly_cash_flow")
      .eq("user_id", user!.id),
  ]);

  const totalCashFlow =
    analyses?.reduce((sum, a) => sum + (a.monthly_cash_flow ?? 0), 0) ?? 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500">Your property investment overview</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Saved Properties"
          value={String(propertyCount ?? 0)}
          icon={Wallet}
        />
        <StatCard
          title="Reports Generated"
          value={String(reportCount ?? 0)}
          icon={FileText}
        />
        <StatCard
          title="Watchlist Items"
          value={String(watchlistCount ?? 0)}
          icon={Star}
        />
        <StatCard
          title="Est. Monthly Cash Flow"
          value={formatCurrency(totalCashFlow)}
          icon={BarChart3}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button asChild className="group">
            <Link href="/analyzer">
              <AnimatedIcon icon={BarChart3} className="mr-2 h-4 w-4" />
              Analyse property
            </Link>
          </Button>
          <Button asChild variant="secondary" className="group">
            <Link href="/suburbs">
              <AnimatedIcon icon={MapPin} className="mr-2 h-4 w-4" />
              Research suburb
            </Link>
          </Button>
          <Button asChild variant="secondary" className="group">
            <Link href="/compare">
              <AnimatedIcon icon={GitCompare} className="mr-2 h-4 w-4" />
              Compare suburbs
            </Link>
          </Button>
          <Button asChild variant="secondary" className="group">
            <Link href="/portfolio">
              <AnimatedIcon icon={Wallet} className="mr-2 h-4 w-4" />
              Add portfolio property
            </Link>
          </Button>
          <Button asChild variant="outline" className="group">
            <Link href="/settings">
              <AnimatedIcon icon={Settings} className="mr-2 h-4 w-4" />
              Account settings
            </Link>
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="mb-4 text-lg font-semibold">Recent AI Reports</h2>
          {recentReports && recentReports.length > 0 ? (
            <div className="space-y-4">
              {recentReports.map((report) => (
                <ReportCard key={report.id} report={report} />
              ))}
            </div>
          ) : (
            <Card className="border-dashed">
              <CardContent className="py-8 text-center text-sm text-gray-500">
                No reports yet.{" "}
                <Link href="/analyzer" className="text-emerald-600">
                  Analyse a property
                </Link>
              </CardContent>
            </Card>
          )}
        </div>
        <div>
          <h2 className="mb-4 text-lg font-semibold">Saved Properties</h2>
          {recentProperties && recentProperties.length > 0 ? (
            <div className="space-y-3">
              {recentProperties.map((p) => (
                <Card key={p.id}>
                  <CardContent className="py-4">
                    <p className="font-medium">{p.title}</p>
                    <p className="text-sm text-gray-500">
                      {p.suburb}, {p.state}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="border-dashed">
              <CardContent className="py-8 text-center text-sm text-gray-500">
                No saved properties yet.
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
