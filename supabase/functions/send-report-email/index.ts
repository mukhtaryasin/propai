import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { getAuthenticatedClient, isAuthError } from "../_shared/auth.ts";
import { AI_DISCLAIMER } from "../_shared/constants.ts";
import { handleOptions, jsonResponse } from "../_shared/http.ts";
import { sendReportEmail } from "../_shared/resend.ts";
import {
  parsePropertyReportContent,
  requireUuid,
} from "../_shared/validate.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return handleOptions();

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  try {
    const { supabase, user } = await getAuthenticatedClient(req);

    if (!user.email) {
      return jsonResponse({ error: "Unauthorized" }, 401);
    }

    const body = await req.json();
    const reportId = requireUuid(body?.reportId, "reportId");

    const { data: report, error } = await supabase
      .from("ai_reports")
      .select("*")
      .eq("id", reportId)
      .eq("user_id", user.id)
      .single();

    if (error || !report) {
      return jsonResponse({ error: "Report not found" }, 404);
    }

    const content = parsePropertyReportContent(report.content);
    const siteUrl =
      Deno.env.get("SITE_URL") ??
      Deno.env.get("NEXT_PUBLIC_SITE_URL") ??
      "http://localhost:3000";

    const rawContent = report.content as Record<string, unknown> | null;
    const areaContext =
      rawContent?.area_context && typeof rawContent.area_context === "object"
        ? (rawContent.area_context as Record<string, unknown>)
        : null;

    const metrics = [
      { label: "Rating", value: content.rating },
      {
        label: "Recommendation",
        value:
          content.final_recommendation.length > 120
            ? `${content.final_recommendation.slice(0, 120)}...`
            : content.final_recommendation,
      },
    ];

    if (areaContext && typeof areaContext.fiveYearGrowthPct === "number") {
      metrics.push({
        label: "5-year area growth",
        value: `${areaContext.fiveYearGrowthPct}%`,
      });
    }

    const result = await sendReportEmail({
      to: user.email,
      title: report.title,
      summary: report.summary || content.summary,
      rating: content.rating,
      reportType: report.report_type,
      strengths: content.strengths,
      risks: content.risks,
      finalRecommendation: content.final_recommendation,
      areaAnalysisSummary: content.area_analysis?.summary ?? null,
      metrics,
      reportUrl: `${siteUrl}/reports/${report.id}`,
      disclaimer: AI_DISCLAIMER,
    });

    await supabase.from("email_logs").insert({
      user_id: user.id,
      email: user.email,
      subject: `Your PropPilot AI Report: ${report.title}`,
      status: "sent",
      resend_id: result.id,
    });

    return jsonResponse({ success: true, id: result.id });
  } catch (error) {
    if (isAuthError(error)) {
      return jsonResponse({ error: error.message }, 401);
    }

    console.error("send-report-email error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to send email";
    return jsonResponse({ error: message }, 500);
  }
});
