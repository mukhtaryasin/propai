import { describe, expect, it } from "vitest";
import { fetchPropertyPageText } from "@/lib/property/fetch-listing-page";

describe("fetchPropertyPageText", () => {
  it("strips HTML from listing pages", async () => {
    const originalFetch = globalThis.fetch;
    const listingHtml =
      "<html><body><h1>3 bed house in Parramatta NSW</h1>" +
      "<p>Guide price $850,000. Weekly rent $650.</p></body></html>";

    globalThis.fetch = async () =>
      new Response(listingHtml, {
        status: 200,
        headers: { "Content-Type": "text/html" },
      });

    try {
      const text = await fetchPropertyPageText("https://www.domain.com.au/listing");
      expect(text).toContain("3 bed house");
      expect(text).toContain("$850,000");
      expect(text).not.toContain("<h1>");
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it("retries on HTTP 429 then succeeds", async () => {
    const originalFetch = globalThis.fetch;
    let attempts = 0;

    globalThis.fetch = async () => {
      attempts += 1;
      if (attempts < 2) {
        return new Response("Too Many Requests", { status: 429 });
      }
      return new Response(
        "<html><body><h1>3 bed house in Sydney NSW</h1><p>Guide price $900,000. Weekly rent $650. Close to station and schools.</p></body></html>",
        {
        status: 200,
        headers: { "Content-Type": "text/html" },
      });
    };

    try {
      const text = await fetchPropertyPageText("https://www.realestate.com.au/listing");
      expect(attempts).toBe(2);
      expect(text).toContain("$900,000");
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
