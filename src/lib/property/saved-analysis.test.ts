import { describe, expect, it } from "vitest";
import {
  analysisToResult,
  propertyToFormValues,
} from "@/lib/property/saved-analysis";

describe("saved-analysis helpers", () => {
  it("maps property row to form values", () => {
    const values = propertyToFormValues({
      id: "p1",
      title: "Unit in Parramatta",
      address: "1 George St",
      suburb: "Parramatta",
      state: "NSW",
      purchase_price: 800000,
      deposit_amount: 160000,
      interest_rate: 6.5,
      loan_term_years: 30,
      weekly_rent: 650,
      council_rates_annual: 2000,
      insurance_annual: 1200,
      strata_annual: 0,
      maintenance_annual: 1500,
      latitude: null,
      longitude: null,
      notes: null,
      loan_amount: 640000,
    });

    expect(values.title).toBe("Unit in Parramatta");
    expect(values.purchasePrice).toBe(800000);
  });

  it("reconstructs analysis results from saved metrics", () => {
    const property = {
      id: "p1",
      title: "Test",
      address: null,
      suburb: "Sydney",
      state: "NSW",
      purchase_price: 900000,
      deposit_amount: 180000,
      interest_rate: 6,
      loan_term_years: 30,
      weekly_rent: 700,
      council_rates_annual: 2000,
      insurance_annual: 1000,
      strata_annual: 0,
      maintenance_annual: 1000,
      latitude: null,
      longitude: null,
      notes: null,
      loan_amount: 720000,
    };

    const result = analysisToResult(
      {
        id: "a1",
        property_id: "p1",
        created_at: null,
        gross_yield: 4.05,
        net_yield: 1.2,
        monthly_cash_flow: -120,
        monthly_repayment: 4300,
        annual_cash_flow: -1440,
        ai_rating: "Moderate",
        ai_summary: "Summary",
        properties: property,
        reportId: null,
      },
      property
    );

    expect(result.grossYield).toBe(4.05);
    expect(result.monthlyCashFlow).toBe(-120);
  });
});
