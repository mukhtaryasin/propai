import { describe, expect, it } from "vitest";
import { calculatePropertyAnalysis } from "@/lib/calculations/property";

describe("calculatePropertyAnalysis", () => {
  it("computes loan amount from purchase price and deposit", () => {
    const result = calculatePropertyAnalysis({
      purchasePrice: 750000,
      depositAmount: 150000,
      interestRate: 6.5,
      loanTermYears: 30,
      weeklyRent: 650,
    });
    expect(result.loanAmount).toBe(600000);
  });

  it("computes monthly income from weekly rent", () => {
    const result = calculatePropertyAnalysis({
      purchasePrice: 750000,
      depositAmount: 150000,
      interestRate: 6.5,
      loanTermYears: 30,
      weeklyRent: 650,
    });
    expect(result.monthlyIncome).toBeCloseTo((650 * 52) / 12, 2);
  });

  it("computes gross yield as percentage", () => {
    const result = calculatePropertyAnalysis({
      purchasePrice: 750000,
      depositAmount: 150000,
      interestRate: 6.5,
      loanTermYears: 30,
      weeklyRent: 650,
    });
    expect(result.grossYield).toBeCloseTo(((650 * 52) / 750000) * 100, 2);
  });
});
