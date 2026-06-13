import { describe, expect, it } from "vitest";
import { buildReportEmailHtml } from "@/lib/email/report-email-html";
import { GOOGLE_FONTS_OUTFIT_URL, REPORT_FONT_FAMILY } from "@/lib/reports/report-brand";

describe("buildReportEmailHtml", () => {
  it("uses Outfit font and includes report sections", () => {
    const html = buildReportEmailHtml({
      title: "Investment Report — Test Property",
      summary: "Summary text",
      rating: "Good",
      reportType: "property",
      strengths: ["Strong yield"],
      risks: ["Interest rate risk"],
      finalRecommendation: "Proceed with due diligence.",
      metrics: [{ label: "Rating", value: "Good" }],
      reportUrl: "https://example.com/reports/1",
      disclaimer: "Not financial advice.",
    });

    expect(html).toContain(GOOGLE_FONTS_OUTFIT_URL);
    expect(html).toContain(REPORT_FONT_FAMILY);
    expect(html).toContain("Executive Summary");
    expect(html).toContain("Strengths");
    expect(html).toContain("Export PDF");
  });
});
