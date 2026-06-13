import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { getAuthenticatedClient, isAuthError } from "../_shared/auth.ts";
import { generatePropertyReport } from "../_shared/openai.ts";
import { handleOptions, jsonResponse } from "../_shared/http.ts";
import {
  parsePropertyReportContent,
  parsePropertyReportRequest,
} from "../_shared/validate.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return handleOptions();

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  try {
    const { supabase, user } = await getAuthenticatedClient(req);
    const body = await req.json();
    const input = parsePropertyReportRequest(body);

    const rawContent = await generatePropertyReport({
      ...input,
      areaContext:
        body && typeof body === "object" && "areaContext" in body
          ? (body as Record<string, unknown>).areaContext as Record<string, unknown>
          : undefined,
    });
    const reportContent = {
      ...parsePropertyReportContent(rawContent),
      area_context:
        body && typeof body === "object" && "areaContext" in body
          ? (body as Record<string, unknown>).areaContext
          : undefined,
    };

    const existingPropertyId =
      typeof body?.propertyId === "string" ? body.propertyId : undefined;
    const existingAnalysisId =
      typeof body?.analysisId === "string" ? body.analysisId : undefined;
    const latitude =
      typeof body?.latitude === "number" ? body.latitude : undefined;
    const longitude =
      typeof body?.longitude === "number" ? body.longitude : undefined;
    const address = typeof body?.address === "string" ? body.address : undefined;
    const bedrooms = typeof body?.bedrooms === "number" ? body.bedrooms : undefined;
    const bathrooms = typeof body?.bathrooms === "number" ? body.bathrooms : undefined;
    const carSpaces = typeof body?.carSpaces === "number" ? body.carSpaces : undefined;
    const propertyUrl =
      typeof body?.propertyUrl === "string" ? body.propertyUrl : undefined;
    const councilRatesAnnual =
      typeof body?.councilRatesAnnual === "number"
        ? body.councilRatesAnnual
        : undefined;
    const strataAnnual =
      typeof body?.strataAnnual === "number" ? body.strataAnnual : undefined;

    const propertyDetails = {
      title: input.propertyTitle,
      suburb: input.suburb,
      state: input.state,
      purchase_price: input.purchasePrice,
      deposit_amount: input.depositAmount,
      interest_rate: input.interestRate,
      loan_term_years: input.loanTermYears,
      weekly_rent: input.weeklyRent,
      council_rates_annual: councilRatesAnnual,
      strata_annual: strataAnnual,
      notes: input.notes,
      latitude,
      longitude,
      address,
      bedrooms,
      bathrooms,
      car_spaces: carSpaces,
      property_url: propertyUrl,
    };

    let propertyId: string;

    if (existingPropertyId) {
      const { error: propertyError } = await supabase
        .from("properties")
        .update(propertyDetails)
        .eq("id", existingPropertyId)
        .eq("user_id", user.id);

      if (propertyError) throw propertyError;
      propertyId = existingPropertyId;

      if (existingAnalysisId) {
        const { error: analysisError } = await supabase
          .from("property_analyses")
          .update({
            gross_yield: input.grossYield,
            net_yield: input.netYield,
            monthly_repayment: input.monthlyRepayment,
            monthly_cash_flow: input.monthlyCashFlow,
            annual_cash_flow: input.annualCashFlow,
            ai_rating: reportContent.rating,
            ai_summary: reportContent.summary,
          })
          .eq("id", existingAnalysisId)
          .eq("user_id", user.id);

        if (analysisError) throw analysisError;
      }
    } else {
      const { data: property, error: propertyError } = await supabase
        .from("properties")
        .insert({
          user_id: user.id,
          ...propertyDetails,
        })
        .select()
        .single();

      if (propertyError) throw propertyError;
      propertyId = property.id;

      const { error: analysisError } = await supabase
        .from("property_analyses")
        .insert({
          user_id: user.id,
          property_id: property.id,
          gross_yield: input.grossYield,
          net_yield: input.netYield,
          monthly_repayment: input.monthlyRepayment,
          monthly_cash_flow: input.monthlyCashFlow,
          annual_cash_flow: input.annualCashFlow,
          ai_rating: reportContent.rating,
          ai_summary: reportContent.summary,
        });

      if (analysisError) throw analysisError;
    }

    const { data: report, error: reportError } = await supabase
      .from("ai_reports")
      .insert({
        user_id: user.id,
        property_id: propertyId,
        title: `Investment Report — ${input.propertyTitle}`,
        report_type: "property",
        content: reportContent,
        summary: reportContent.summary,
      })
      .select()
      .single();

    if (reportError) throw reportError;

    return jsonResponse({ report, content: reportContent });
  } catch (error) {
    if (isAuthError(error)) {
      return jsonResponse({ error: error.message }, 401);
    }

    console.error("generate-report error:", error);
    return jsonResponse({ error: "Failed to generate report" }, 500);
  }
});
