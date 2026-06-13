import {
  GOOGLE_FONTS_OUTFIT_URL,
  REPORT_FONT_FAMILY,
  reportBrandColors,
} from "@/lib/reports/report-brand";

export type ReportEmailContent = {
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
};

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderList(items: string[], color = reportBrandColors.body) {
  if (items.length === 0) return "";
  return `<ul style="margin:8px 0 0;padding-left:18px;color:${color};font-size:14px;line-height:22px">${items
    .map((item) => `<li style="margin-bottom:6px">${escapeHtml(item)}</li>`)
    .join("")}</ul>`;
}

export function buildReportEmailHtml(content: ReportEmailContent) {
  const metricRows = content.metrics
    .map(
      (metric) =>
        `<tr>
          <td style="padding:8px 0;color:${reportBrandColors.muted};font-size:13px;width:140px">${escapeHtml(metric.label)}</td>
          <td style="padding:8px 0;color:${reportBrandColors.body};font-size:14px;font-weight:600">${escapeHtml(metric.value)}</td>
        </tr>`
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <link href="${GOOGLE_FONTS_OUTFIT_URL}" rel="stylesheet" />
  <title>${escapeHtml(content.title)}</title>
</head>
<body style="margin:0;padding:24px;background:${reportBrandColors.background};font-family:'${REPORT_FONT_FAMILY}',Arial,sans-serif">
  <div style="max-width:600px;margin:0 auto;background:${reportBrandColors.card};border:1px solid ${reportBrandColors.border};padding:32px">
    <p style="margin:0 0 8px;font-size:12px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${reportBrandColors.primary}">PropPilot AI</p>
    <h1 style="margin:0 0 12px;font-size:24px;font-weight:700;line-height:1.3;color:${reportBrandColors.foreground}">${escapeHtml(content.title)}</h1>
    <p style="margin:0 0 20px;font-size:13px;color:${reportBrandColors.muted}">
      <span style="display:inline-block;margin-right:8px;padding:4px 10px;background:${reportBrandColors.primaryLight};color:${reportBrandColors.primary};font-weight:600;border-radius:999px">${escapeHtml(content.rating)}</span>
      <span style="display:inline-block;padding:4px 10px;background:#f3f4f6;color:${reportBrandColors.body};font-weight:500;border-radius:999px">${escapeHtml(content.reportType)}</span>
    </p>
    <h2 style="margin:0 0 8px;font-size:16px;font-weight:600;color:${reportBrandColors.foreground}">Executive Summary</h2>
    <p style="margin:0 0 24px;font-size:14px;line-height:24px;color:${reportBrandColors.body}">${escapeHtml(content.summary)}</p>
    ${
      content.areaAnalysisSummary
        ? `<h2 style="margin:0 0 8px;font-size:16px;font-weight:600;color:${reportBrandColors.foreground}">Area Analysis</h2>
    <p style="margin:0 0 24px;font-size:14px;line-height:24px;color:${reportBrandColors.body}">${escapeHtml(content.areaAnalysisSummary)}</p>`
        : ""
    }
    <table style="width:100%;border-collapse:collapse;margin-bottom:24px">${metricRows}</table>
    <div style="display:block;margin-bottom:24px">
      <h2 style="margin:0 0 8px;font-size:16px;font-weight:600;color:${reportBrandColors.foreground}">Strengths</h2>
      ${renderList(content.strengths.slice(0, 4))}
    </div>
    <div style="display:block;margin-bottom:24px">
      <h2 style="margin:0 0 8px;font-size:16px;font-weight:600;color:${reportBrandColors.foreground}">Risks</h2>
      ${renderList(content.risks.slice(0, 4), reportBrandColors.risk)}
    </div>
    <h2 style="margin:0 0 8px;font-size:16px;font-weight:600;color:${reportBrandColors.foreground}">Final Recommendation</h2>
    <p style="margin:0 0 24px;font-size:14px;line-height:24px;color:${reportBrandColors.body}">${escapeHtml(content.finalRecommendation)}</p>
    <a href="${escapeHtml(content.reportUrl)}" style="display:inline-block;background:${reportBrandColors.primary};color:#ffffff;font-size:14px;font-weight:600;padding:12px 24px;text-decoration:none;border-radius:8px">View Full Report &amp; Export PDF</a>
    <hr style="border:none;border-top:1px solid ${reportBrandColors.border};margin:28px 0 16px" />
    <p style="margin:0;font-size:11px;line-height:18px;color:${reportBrandColors.muted}">${escapeHtml(content.disclaimer)}</p>
  </div>
</body>
</html>`;
}
