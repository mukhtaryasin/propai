export function requireString(value: unknown, field: string): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`${field} is required`);
  }
  return value.trim();
}

export function requireNumber(value: unknown, field: string): number {
  if (typeof value !== "number" || Number.isNaN(value)) {
    throw new Error(`${field} must be a number`);
  }
  return value;
}

export function requireUuid(value: unknown, field: string): string {
  const str = requireString(value, field);
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      str,
    )
  ) {
    throw new Error(`${field} must be a valid UUID`);
  }
  return str;
}

export function requireUrl(value: unknown, field: string): string {
  const str = requireString(value, field);
  try {
    new URL(str);
  } catch {
    throw new Error(`${field} must be a valid URL`);
  }
  return str;
}

export function requirePageText(value: unknown, field: string): string {
  const str = requireString(value, field);
  if (str.length < 50) {
    throw new Error(`${field} must contain listing page content`);
  }
  return str.slice(0, 18_000);
}

export function parsePropertyReportRequest(body: unknown) {
  if (!body || typeof body !== "object") {
    throw new Error("Invalid request body");
  }
  const b = body as Record<string, unknown>;

  return {
    propertyTitle: requireString(b.propertyTitle, "propertyTitle"),
    suburb: requireString(b.suburb, "suburb"),
    state: requireString(b.state, "state"),
    purchasePrice: requireNumber(b.purchasePrice, "purchasePrice"),
    depositAmount: requireNumber(b.depositAmount, "depositAmount"),
    interestRate: requireNumber(b.interestRate, "interestRate"),
    loanTermYears: requireNumber(b.loanTermYears, "loanTermYears"),
    weeklyRent: requireNumber(b.weeklyRent, "weeklyRent"),
    grossYield: requireNumber(b.grossYield, "grossYield"),
    netYield: requireNumber(b.netYield, "netYield"),
    monthlyCashFlow: requireNumber(b.monthlyCashFlow, "monthlyCashFlow"),
    annualCashFlow: requireNumber(b.annualCashFlow, "annualCashFlow"),
    monthlyRepayment: requireNumber(b.monthlyRepayment, "monthlyRepayment"),
    notes: typeof b.notes === "string" ? b.notes : undefined,
  };
}

export function parsePropertyReportContent(content: unknown) {
  if (!content || typeof content !== "object") {
    throw new Error("Invalid report content");
  }
  const c = content as Record<string, unknown>;
  const rating = requireString(c.rating, "rating");
  if (!["Good", "Moderate", "High Risk"].includes(rating)) {
    throw new Error("Invalid report rating");
  }

  return {
    rating,
    summary: requireString(c.summary, "summary"),
    strengths: Array.isArray(c.strengths) ? c.strengths.map(String) : [],
    risks: Array.isArray(c.risks) ? c.risks.map(String) : [],
    questions_to_ask_agent: Array.isArray(c.questions_to_ask_agent)
      ? c.questions_to_ask_agent.map(String)
      : [],
    due_diligence_checklist: Array.isArray(c.due_diligence_checklist)
      ? c.due_diligence_checklist.map(String)
      : [],
    final_recommendation: requireString(c.final_recommendation, "final_recommendation"),
    area_analysis:
      c.area_analysis && typeof c.area_analysis === "object"
        ? {
            summary: requireString(
              (c.area_analysis as Record<string, unknown>).summary,
              "area_analysis.summary",
            ),
            investment_outlook: requireString(
              (c.area_analysis as Record<string, unknown>).investment_outlook,
              "area_analysis.investment_outlook",
            ),
            lifestyle_score: requireNumber(
              (c.area_analysis as Record<string, unknown>).lifestyle_score,
              "area_analysis.lifestyle_score",
            ),
            family_appeal: requireString(
              (c.area_analysis as Record<string, unknown>).family_appeal,
              "area_analysis.family_appeal",
            ),
            rental_market: requireString(
              (c.area_analysis as Record<string, unknown>).rental_market,
              "area_analysis.rental_market",
            ),
            location_highlights: Array.isArray(
              (c.area_analysis as Record<string, unknown>).location_highlights,
            )
              ? ((c.area_analysis as Record<string, unknown>)
                  .location_highlights as unknown[]).map(String)
              : [],
            amenity_insights: Array.isArray(
              (c.area_analysis as Record<string, unknown>).amenity_insights,
            )
              ? ((c.area_analysis as Record<string, unknown>)
                  .amenity_insights as unknown[]).map(String)
              : [],
          }
        : undefined,
  };
}
