import { describe, expect, it } from "vitest";
import { parseAustralianAddressComponents } from "@/lib/google-maps/loader";

describe("parseAustralianAddressComponents", () => {
  it("parses suburb and state from new Places address components", () => {
    const parsed = parseAustralianAddressComponents(
      "42 George St, Sydney NSW 2000, Australia",
      [
        { longText: "42", shortText: "42", types: ["street_number"] },
        { longText: "George Street", shortText: "George St", types: ["route"] },
        { longText: "Sydney", shortText: "Sydney", types: ["locality"] },
        { longText: "New South Wales", shortText: "NSW", types: ["administrative_area_level_1"] },
      ],
      { lat: -33.865, lng: 151.209 }
    );

    expect(parsed.address).toContain("George St");
    expect(parsed.suburb).toBe("Sydney");
    expect(parsed.state).toBe("NSW");
    expect(parsed.latitude).toBe(-33.865);
    expect(parsed.longitude).toBe(151.209);
  });
});
