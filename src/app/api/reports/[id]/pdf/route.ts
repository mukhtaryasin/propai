import React from "react";
import { NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import { createClient, getUser } from "@/lib/supabase/server";
import { propertyReportSchema } from "@/lib/validations/schemas";
import { ReportPdfDocument } from "@/lib/reports/report-pdf-document";
import { registerReportPdfFonts } from "@/lib/reports/register-pdf-fonts";

type RouteContext = {
  params: Promise<{ id: string }>;
};

function sanitizeFilename(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const user = await getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabase = await createClient();
    const { data: report } = await supabase
      .from("ai_reports")
      .select("*")
      .eq("id", id)
      .eq("user_id", user.id)
      .single();

    if (!report) {
      return NextResponse.json({ error: "Report not found" }, { status: 404 });
    }

    const content = propertyReportSchema.parse(report.content);
    registerReportPdfFonts();

    const buffer = await renderToBuffer(
      React.createElement(ReportPdfDocument, {
        title: report.title,
        reportType: report.report_type,
        content,
        createdAt: report.created_at
          ? new Date(report.created_at).toLocaleDateString("en-AU")
          : undefined,
      })
    );

    const filename = `proppilot-${sanitizeFilename(report.title) || "report"}.pdf`;

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("PDF export error:", error);
    return NextResponse.json({ error: "Failed to export PDF" }, { status: 500 });
  }
}
