const TEST_RECIPIENT = "delivered@resend.dev";

import { buildReportEmailHtml } from "./report-email-html.ts";

type SendEmailInput = {
  to: string | string[];
  subject: string;
  html: string;
};

async function sendEmail({ to, subject, html }: SendEmailInput) {
  const apiKey = Deno.env.get("RESEND_API_KEY");
  if (!apiKey) throw new Error("RESEND_API_KEY is not configured");

  const from =
    Deno.env.get("RESEND_FROM_EMAIL") ?? "PropPilot AI <onboarding@resend.dev>";

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: Array.isArray(to) ? to : [to],
      subject,
      html,
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message ?? `Resend error (${res.status})`);
  }

  return data as { id: string };
}

export async function sendResendTestEmail() {
  const data = await sendEmail({
    to: TEST_RECIPIENT,
    subject: "PropPilot AI connection test",
    html: "<p>Integration / E2E test email — safe to ignore.</p>",
  });

  if (!data.id) throw new Error("Resend did not return an email id");
  return { ok: true as const, id: data.id };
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
  disclaimer,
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
  disclaimer: string;
}) {
  const html = buildReportEmailHtml({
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
    disclaimer,
  });

  return sendEmail({
    to,
    subject: `Your PropPilot AI Report: ${title}`,
    html,
  });
}

export async function checkResendConnection() {
  return sendResendTestEmail();
}
