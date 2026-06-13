import { Resend } from "resend";
import { ReportEmail } from "@/lib/email/report-email";
import { buildReportEmailHtml } from "@/lib/email/report-email-html";
import { AI_DISCLAIMER } from "@/lib/constants";

function getResend() {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error("RESEND_API_KEY is not configured");
  return new Resend(key);
}

export async function sendReportEmail({
  to,
  title,
  summary,
  rating,
  reportType,
  strengths,
  risks,
  finalRecommendation,
  areaAnalysisSummary,
  metrics,
  reportUrl,
}: {
  to: string;
  title: string;
  summary: string;
  rating: string;
  reportType: string;
  strengths: string[];
  risks: string[];
  finalRecommendation: string;
  areaAnalysisSummary?: string | null;
  metrics: { label: string; value: string }[];
  reportUrl: string;
}) {
  const from = process.env.RESEND_FROM_EMAIL || "PropPilot AI <onboarding@resend.dev>";
  const resend = getResend();
  const emailProps = {
    title,
    summary,
    rating,
    reportType,
    strengths,
    risks,
    finalRecommendation,
    areaAnalysisSummary,
    metrics,
    reportUrl,
    disclaimer: AI_DISCLAIMER,
  };

  return resend.emails.send({
    from,
    to,
    subject: `Your PropPilot AI Report: ${title}`,
    react: ReportEmail(emailProps),
    html: buildReportEmailHtml(emailProps),
  });
}
