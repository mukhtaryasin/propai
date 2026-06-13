import OpenAI from "openai";
import { extractedPropertySchema } from "@/lib/validations/schemas";

export { fetchPropertyPageText } from "@/lib/property/fetch-listing-page";

function getOpenAI() {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error("OPENAI_API_KEY is not configured");
  return new OpenAI({ apiKey: key });
}

export async function checkOpenAIConnection() {
  const openai = getOpenAI();
  await openai.chat.completions.create({
    model: "gpt-4o-mini",
    max_tokens: 5,
    messages: [{ role: "user", content: "ping" }],
  });
  return { ok: true };
}

export async function extractPropertyFromUrl(url: string, pageText: string) {
  const openai = getOpenAI();
  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: `You extract Australian property listing data from webpage text. Return JSON only with keys:
title, address, suburb, state (AU state code), purchasePrice (number AUD or null), weeklyRent (weekly rent estimate number or null),
bedrooms (int or null), bathrooms (number or null), carSpaces (parking/car spaces int or null),
councilRatesAnnual (annual council rates AUD or null), strataAnnual (annual body corporate/strata AUD or null),
propertyType (string or null), notes (string), confidence ("high"|"medium"|"low"), sourceSnippet (short quote from page).
Use null for unknown numeric fields. Infer suburb/state from address when possible. Never invent a price if not found.`,
      },
      {
        role: "user",
        content: JSON.stringify({ url, pageText }),
      },
    ],
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) throw new Error("No response from OpenAI");

  return extractedPropertySchema.parse(JSON.parse(content));
}
