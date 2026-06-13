import { createClient } from "@/lib/supabase/server";
import { ReportCard } from "@/components/reports/report-card";
import { EmptyState } from "@/components/ui/empty-state";
import { FileText } from "lucide-react";

export default async function ReportsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: reports } = await supabase
    .from("ai_reports")
    .select("*")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Saved Reports</h1>
        <p className="text-gray-500">Your AI-generated investment reports</p>
      </div>

      {reports && reports.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {reports.map((report) => (
            <ReportCard key={report.id} report={report} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={FileText}
          title="No reports yet"
          description="Generate your first AI investment report from the property analyzer."
          actionLabel="Analyse Property"
          href="/analyzer"
        />
      )}
    </div>
  );
}
