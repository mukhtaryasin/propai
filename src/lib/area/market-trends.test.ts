import { describe, expect, it } from "vitest";
import { buildAreaMarketTrends } from "./market-trends";

describe("buildAreaMarketTrends", () => {
  it("returns stable metrics for the same suburb", () => {
    const first = buildAreaMarketTrends({
      suburb: "Parramatta",
      state: "NSW",
      purchasePrice: 850000,
      endYear: 2025,
    });
    const second = buildAreaMarketTrends({
      suburb: "Parramatta",
      state: "NSW",
      purchasePrice: 850000,
      endYear: 2025,
    });

    expect(first).toEqual(second);
  });

  it("includes yearly metrics with expected fields", () => {
    const trends = buildAreaMarketTrends({
      suburb: "Richmond",
      state: "VIC",
      purchasePrice: 720000,
      endYear: 2025,
    });

    expect(trends.yearlyMetrics.length).toBeGreaterThan(5);
    expect(trends.currentMedianPrice).toBeGreaterThan(0);
    expect(trends.fiveYearGrowthPct).toBeTypeOf("number");
    expect(trends.yearlyMetrics[0]).toMatchObject({
      year: expect.any(Number),
      medianPrice: expect.any(Number),
      popularityIndex: expect.any(Number),
      rentalDemandIndex: expect.any(Number),
    });
  });
});
