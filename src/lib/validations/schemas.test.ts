import { describe, expect, it } from "vitest";
import { extractedPropertySchema, propertyUrlSchema } from "@/lib/validations/schemas";

describe("propertyUrlSchema", () => {
  it("accepts valid listing URLs", () => {
    expect(
      propertyUrlSchema.safeParse({ url: "https://www.domain.com.au/property-123" }).success
    ).toBe(true);
  });

  it("rejects invalid URLs", () => {
    expect(propertyUrlSchema.safeParse({ url: "not-a-url" }).success).toBe(false);
  });
});

describe("extractedPropertySchema", () => {
  it("parses AI extraction payload", () => {
    const result = extractedPropertySchema.safeParse({
      title: "2 Bed Unit in Parramatta",
      suburb: "Parramatta",
      state: "NSW",
      purchasePrice: 650000,
      weeklyRent: 550,
      confidence: "high",
    });
    expect(result.success).toBe(true);
  });
});
