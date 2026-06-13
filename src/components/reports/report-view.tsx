import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ExportPdfButton } from "@/components/reports/export-pdf-button";
import { ReportBackButton } from "@/components/reports/report-back-button";
import { DISCLAIMER } from "@/lib/constants";
import { AreaInsightsPanel } from "@/components/property/area-insights-panel";
import type { PropertyReportContent } from "@/lib/validations/schemas";

type ReportViewProps = {
  reportId: string;
  title: string;
  reportType: string;
  content: PropertyReportContent;
  createdAt?: string | null;
  backHref?: string;
  backLabel?: string;
};

export function ReportView({
  reportId,
  title,
  reportType,
  content,
  createdAt,
  backHref,
  backLabel = "Back",
}: ReportViewProps) {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {backHref ? (
        <ReportBackButton href={backHref} label={backLabel} />
      ) : null}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-3">
            <Badge>{content.rating}</Badge>
            <Badge variant="secondary">{reportType}</Badge>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
          {createdAt && (
            <p className="mt-1 text-sm text-gray-500">{createdAt}</p>
          )}
        </div>
        <ExportPdfButton reportId={reportId} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Executive Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-700">{content.summary}</p>
        </CardContent>
      </Card>

      {content.area_context && (
        <AreaInsightsPanel
          areaContext={content.area_context}
          areaAnalysis={content.area_analysis}
        />
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <ListCard title="Strengths" items={content.strengths} />
        <ListCard title="Risks" items={content.risks} variant="destructive" />
      </div>

      <ListCard
        title="Questions to Ask Your Agent"
        items={content.questions_to_ask_agent}
      />
      <ListCard
        title="Due Diligence Checklist"
        items={content.due_diligence_checklist}
      />

      <Card>
        <CardHeader>
          <CardTitle>Final Recommendation</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-700">{content.final_recommendation}</p>
        </CardContent>
      </Card>

      <Card className="border-amber-200 bg-amber-50">
        <CardContent className="pt-6">
          <p className="text-xs text-amber-900">{DISCLAIMER}</p>
        </CardContent>
      </Card>
    </div>
  );
}

function ListCard({
  title,
  items,
  variant,
}: {
  title: string;
  items: string[];
  variant?: "destructive";
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2">
          {items.map((item, i) => (
            <li
              key={i}
              className={`text-sm ${variant === "destructive" ? "text-red-700" : "text-gray-700"}`}
            >
              • {item}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
