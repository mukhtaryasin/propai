import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ReportView } from "@/components/reports/report-view";
import { propertyReportSchema } from "@/lib/validations/schemas";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ from?: string }>;
};

export default async function ReportDetailPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { from } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: report } = await supabase
    .from("ai_reports")
    .select("*")
    .eq("id", id)
    .eq("user_id", user!.id)
    .single();

  if (!report) notFound();

  const content = propertyReportSchema.parse(report.content);

  return (
    <ReportView
      reportId={report.id}
      title={report.title}
      reportType={report.report_type}
      content={content}
      backHref={from === "analyzer" ? "/analyzer" : "/reports"}
      backLabel={from === "analyzer" ? "Back to analyses" : "Back to reports"}
      createdAt={
        report.created_at
          ? new Date(report.created_at).toLocaleDateString("en-AU")
          : undefined
      }
    />
  );
}
