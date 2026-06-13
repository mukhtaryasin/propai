import type { PropertyAnalysisResult } from "@/lib/calculations/property";
import { calculatePropertyAnalysis } from "@/lib/calculations/property";
import type { PropertyFormValues } from "@/lib/validations/schemas";

export type SavedProperty = {
  id: string;
  title: string;
  address: string | null;
  suburb: string | null;
  state: string | null;
  purchase_price: number | null;
  deposit_amount: number | null;
  interest_rate: number | null;
  loan_term_years: number | null;
  weekly_rent: number | null;
  council_rates_annual: number | null;
  insurance_annual: number | null;
  strata_annual: number | null;
  maintenance_annual: number | null;
  latitude: number | null;
  longitude: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  car_spaces: number | null;
  property_url: string | null;
  notes: string | null;
  loan_amount: number | null;
};

export type SavedAnalysis = {
  id: string;
  property_id: string;
  created_at: string | null;
  gross_yield: number | null;
  net_yield: number | null;
  monthly_cash_flow: number | null;
  monthly_repayment: number | null;
  annual_cash_flow: number | null;
  ai_rating: string | null;
  ai_summary: string | null;
  properties: SavedProperty;
  reportId: string | null;
};

export function propertyToFormValues(property: SavedProperty): PropertyFormValues {
  return {
    title: property.title,
    address: property.address ?? "",
    suburb: property.suburb ?? "",
    state: property.state ?? "NSW",
    latitude: property.latitude ?? undefined,
    longitude: property.longitude ?? undefined,
    propertyUrl: property.property_url ?? "",
    bedrooms: property.bedrooms ?? undefined,
    bathrooms: property.bathrooms != null ? Number(property.bathrooms) : undefined,
    carSpaces: property.car_spaces ?? undefined,
    purchasePrice: Number(property.purchase_price ?? 0),
    depositAmount: Number(property.deposit_amount ?? 0),
    interestRate: Number(property.interest_rate ?? 0),
    loanTermYears: Number(property.loan_term_years ?? 30),
    weeklyRent: Number(property.weekly_rent ?? 0),
    councilRatesAnnual: Number(property.council_rates_annual ?? 0),
    insuranceAnnual: Number(property.insurance_annual ?? 0),
    strataAnnual: Number(property.strata_annual ?? 0),
    maintenanceAnnual: Number(property.maintenance_annual ?? 0),
    notes: property.notes ?? "",
  };
}

export function analysisToResult(
  analysis: SavedAnalysis,
  property: SavedProperty
): PropertyAnalysisResult {
  if (
    analysis.gross_yield != null &&
    analysis.net_yield != null &&
    analysis.monthly_cash_flow != null
  ) {
    const loanAmount =
      Number(property.loan_amount ?? 0) ||
      Number(property.purchase_price ?? 0) - Number(property.deposit_amount ?? 0);

    return {
      loanAmount,
      monthlyRepayment: Number(analysis.monthly_repayment ?? 0),
      monthlyIncome: Number(property.weekly_rent ?? 0) * 52 / 12,
      monthlyExpenses:
        (Number(property.council_rates_annual ?? 0) +
          Number(property.insurance_annual ?? 0) +
          Number(property.strata_annual ?? 0) +
          Number(property.maintenance_annual ?? 0)) /
        12,
      grossYield: Number(analysis.gross_yield),
      netYield: Number(analysis.net_yield),
      monthlyCashFlow: Number(analysis.monthly_cash_flow),
      annualCashFlow: Number(analysis.annual_cash_flow ?? analysis.monthly_cash_flow! * 12),
    };
  }

  return calculatePropertyAnalysis(propertyToFormValues(property));
}

export function formValuesToPropertyInsert(
  values: PropertyFormValues,
  results: PropertyAnalysisResult,
  userId: string
) {
  return {
    user_id: userId,
    title: values.title,
    address: values.address,
    suburb: values.suburb,
    state: values.state,
    purchase_price: values.purchasePrice,
    deposit_amount: values.depositAmount,
    loan_amount: results.loanAmount,
    interest_rate: values.interestRate,
    loan_term_years: values.loanTermYears,
    weekly_rent: values.weeklyRent,
    council_rates_annual: values.councilRatesAnnual,
    insurance_annual: values.insuranceAnnual,
    strata_annual: values.strataAnnual,
    maintenance_annual: values.maintenanceAnnual,
    latitude: values.latitude,
    longitude: values.longitude,
    bedrooms: values.bedrooms,
    bathrooms: values.bathrooms,
    car_spaces: values.carSpaces,
    property_url: values.propertyUrl || null,
    notes: values.notes,
  };
}

export function resultsToAnalysisInsert(
  results: PropertyAnalysisResult,
  userId: string,
  propertyId: string,
  ai?: { rating?: string | null; summary?: string | null }
) {
  return {
    user_id: userId,
    property_id: propertyId,
    gross_yield: results.grossYield,
    net_yield: results.netYield,
    monthly_repayment: results.monthlyRepayment,
    monthly_income: results.monthlyIncome,
    monthly_expenses: results.monthlyExpenses,
    monthly_cash_flow: results.monthlyCashFlow,
    annual_cash_flow: results.annualCashFlow,
    ai_rating: ai?.rating ?? null,
    ai_summary: ai?.summary ?? null,
  };
}
