import { describe, expect, it } from "vitest";
import { checkGoogleMapsConnection, checkSupabaseConnection } from "@/lib/integrations/check-connections";
import { checkOpenAIConnection, checkResendConnection } from "@/lib/integrations/edge-health";

const hasEnv = (key: string) => Boolean(process.env[key]?.trim());

describe("integration: service connections", () => {
  it.skipIf(!hasEnv("NEXT_PUBLIC_SUPABASE_URL") || !hasEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY"))(
    "connects to Supabase",
    async () => {
      await expect(checkSupabaseConnection()).resolves.toEqual({ ok: true });
    },
    15_000
  );

  it.skipIf(!hasEnv("HEALTH_CHECK_SECRET"))(
    "connects to OpenAI via edge function",
    async (ctx) => {
      try {
        const result = await checkOpenAIConnection();
        expect(result.ok).toBe(true);
      } catch (error) {
        if (error instanceof Error && error.message.includes("401")) {
          ctx.skip(true);
        }
        throw error;
      }
    },
    45_000
  );

  it.skipIf(!hasEnv("NEXT_PUBLIC_GOOGLE_MAPS_API_KEY"))(
    "connects to Google Maps Geocoding API",
    async () => {
      const result = await checkGoogleMapsConnection(
        process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!
      );
      expect(result.ok).toBe(true);
    },
    15_000
  );

  it.skipIf(!hasEnv("NEXT_PUBLIC_SUPABASE_URL") || !hasEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY"))(
    "connects to Resend via edge function and sends test email",
    async () => {
      const result = await checkResendConnection();
      expect(result.ok).toBe(true);
      expect(result.id).toBeTruthy();
    },
    30_000
  );
});

describe("integration: extract property helpers", () => {
  it("strips HTML from listing pages", async () => {
    const { fetchPropertyPageText } = await import("@/lib/openai/extract-property");
    const originalFetch = globalThis.fetch;
    const listingHtml =
      "<html><body><h1>3 bed house in Parramatta NSW</h1>" +
      "<p>Guide price $850,000. Weekly rent $650. Close to station and schools.</p>" +
      "<ul><li>Bedrooms: 3</li><li>Bathrooms: 2</li><li>Car spaces: 1</li></ul></body></html>";

    globalThis.fetch = async () =>
      new Response(listingHtml, {
        status: 200,
        headers: { "Content-Type": "text/html" },
      });

    try {
      const text = await fetchPropertyPageText("https://example.com/listing");
      expect(text).toContain("3 bed house");
      expect(text).toContain("$850,000");
      expect(text).not.toContain("<h1>");
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
