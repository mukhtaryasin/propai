import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { AiReport } from "@/types/database";

type ReportCardProps = {
  report: AiReport;
};

export function ReportCard({ report }: ReportCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between">
        <div>
          <CardTitle className="text-base">{report.title}</CardTitle>
          <p className="text-xs text-gray-500 mt-1">
            {report.created_at
              ? new Date(report.created_at).toLocaleDateString("en-AU", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })
              : "—"}
          </p>
        </div>
        <Badge variant="secondary">{report.report_type}</Badge>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-gray-600 line-clamp-2 mb-4">
          {report.summary || "No summary available"}
        </p>
        <Button asChild size="sm" variant="secondary">
          <Link href={`/reports/${report.id}`}>View Report</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
