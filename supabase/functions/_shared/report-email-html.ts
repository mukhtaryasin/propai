import { AI_DISCLAIMER } from "./constants.ts";

const REPORT_FONT_FAMILY = "Outfit";
const GOOGLE_FONTS_OUTFIT_URL =
  "https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&display=swap";

const reportBrandColors = {
  foreground: "#111827",
  muted: "#6b7280",
  body: "#374151",
  border: "#e5e7eb",
  primary: "#059669",
  primaryLight: "#ecfdf5",
  risk: "#b91c1c",
  card: "#ffffff",
  background: "#f8fafc",
};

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
  return `<ul style="margin:8px 0 0;padding-left:18px;color:${color};font-size:14px;line-height:22px;font-family:'${REPORT_FONT_FAMILY}',Arial,sans-serif">${items
    .map((item) => `<li style="margin-bottom:6px">${escapeHtml(item)}</li>`)
    .join("")}</ul>`;
}

export function buildReportEmailHtml(content: ReportEmailContent) {
  const metricRows = content.metrics
    .map(
      (metric) =>
        `<tr>
          <td style="padding:8px 0;color:${reportBrandColors.muted};font-size:13px;width:140px;font-family:'${REPORT_FONT_FAMILY}',Arial,sans-serif">${escapeHtml(metric.label)}</td>
          <td style="padding:8px 0;color:${reportBrandColors.body};font-size:14px;font-weight:600;font-family:'${REPORT_FONT_FAMILY}',Arial,sans-serif">${escapeHtml(metric.value)}</td>
        </tr>`,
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
    <p style="margin:0 0 8px;font-size:12px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${reportBrandColors.primary};font-family:'${REPORT_FONT_FAMILY}',Arial,sans-serif">PropPilot AI</p>
    <h1 style="margin:0 0 12px;font-size:24px;font-weight:700;line-height:1.3;color:${reportBrandColors.foreground};font-family:'${REPORT_FONT_FAMILY}',Arial,sans-serif">${escapeHtml(content.title)}</h1>
    <p style="margin:0 0 20px;font-size:13px;color:${reportBrandColors.muted};font-family:'${REPORT_FONT_FAMILY}',Arial,sans-serif">
      <span style="display:inline-block;margin-right:8px;padding:4px 10px;background:${reportBrandColors.primaryLight};color:${reportBrandColors.primary};font-weight:600;border-radius:999px">${escapeHtml(content.rating)}</span>
      <span style="display:inline-block;padding:4px 10px;background:#f3f4f6;color:${reportBrandColors.body};font-weight:500;border-radius:999px">${escapeHtml(content.reportType)}</span>
    </p>
    <h2 style="margin:0 0 8px;font-size:16px;font-weight:600;color:${reportBrandColors.foreground};font-family:'${REPORT_FONT_FAMILY}',Arial,sans-serif">Executive Summary</h2>
    <p style="margin:0 0 24px;font-size:14px;line-height:24px;color:${reportBrandColors.body};font-family:'${REPORT_FONT_FAMILY}',Arial,sans-serif">${escapeHtml(content.summary)}</p>
    ${
      content.areaAnalysisSummary
        ? `<h2 style="margin:0 0 8px;font-size:16px;font-weight:600;color:${reportBrandColors.foreground};font-family:'${REPORT_FONT_FAMILY}',Arial,sans-serif">Area Analysis</h2>
    <p style="margin:0 0 24px;font-size:14px;line-height:24px;color:${reportBrandColors.body};font-family:'${REPORT_FONT_FAMILY}',Arial,sans-serif">${escapeHtml(content.areaAnalysisSummary)}</p>`
        : ""
    }
    <table style="width:100%;border-collapse:collapse;margin-bottom:24px">${metricRows}</table>
    <h2 style="margin:0 0 8px;font-size:16px;font-weight:600;color:${reportBrandColors.foreground};font-family:'${REPORT_FONT_FAMILY}',Arial,sans-serif">Strengths</h2>
    ${renderList(content.strengths.slice(0, 4))}
    <h2 style="margin:0 0 8px;font-size:16px;font-weight:600;color:${reportBrandColors.foreground};font-family:'${REPORT_FONT_FAMILY}',Arial,sans-serif">Risks</h2>
    ${renderList(content.risks.slice(0, 4), reportBrandColors.risk)}
    <h2 style="margin:0 0 8px;font-size:16px;font-weight:600;color:${reportBrandColors.foreground};font-family:'${REPORT_FONT_FAMILY}',Arial,sans-serif">Final Recommendation</h2>
    <p style="margin:0 0 24px;font-size:14px;line-height:24px;color:${reportBrandColors.body};font-family:'${REPORT_FONT_FAMILY}',Arial,sans-serif">${escapeHtml(content.finalRecommendation)}</p>
    <a href="${escapeHtml(content.reportUrl)}" style="display:inline-block;background:${reportBrandColors.primary};color:#ffffff;font-size:14px;font-weight:600;padding:12px 24px;text-decoration:none;border-radius:8px;font-family:'${REPORT_FONT_FAMILY}',Arial,sans-serif">View Full Report &amp; Export PDF</a>
    <hr style="border:none;border-top:1px solid ${reportBrandColors.border};margin:28px 0 16px" />
    <p style="margin:0;font-size:11px;line-height:18px;color:${reportBrandColors.muted};font-family:'${REPORT_FONT_FAMILY}',Arial,sans-serif">${escapeHtml(content.disclaimer || AI_DISCLAIMER)}</p>
  </div>
</body>
</html>`;
}
