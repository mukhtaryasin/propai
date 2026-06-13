import { AI_DISCLAIMER } from "./constants.ts";

type ChatMessage = { role: "system" | "user"; content: string };

async function chatCompletion(
  messages: ChatMessage[],
  options?: { json?: boolean; maxTokens?: number },
) {
  const apiKey = Deno.env.get("OPENAI_API_KEY");
  if (!apiKey) throw new Error("OPENAI_API_KEY is not configured");

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      max_tokens: options?.maxTokens ?? 4096,
      response_format: options?.json ? { type: "json_object" } : undefined,
      messages,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`OpenAI error (${res.status}): ${err.slice(0, 200)}`);
  }

  const data = await res.json();
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error("No response from OpenAI");
  return content as string;
}

export async function checkOpenAIConnection() {
  await chatCompletion([{ role: "user", content: "ping" }], { maxTokens: 5 });
  return { ok: true };
}

export async function extractPropertyFromUrl(url: string, pageText: string) {
  const content = await chatCompletion(
    [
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
    { json: true },
  );

  return JSON.parse(content);
}

export type PropertyReportInput = {
  propertyTitle: string;
  suburb: string;
  state: string;
  purchasePrice: number;
  depositAmount: number;
  interestRate: number;
  loanTermYears: number;
  weeklyRent: number;
  grossYield: number;
  netYield: number;
  monthlyCashFlow: number;
  annualCashFlow: number;
  monthlyRepayment: number;
  notes?: string;
  areaContext?: Record<string, unknown>;
};

export async function generatePropertyReport(input: PropertyReportInput) {
  const areaContext = input.areaContext ?? null;
  const content = await chatCompletion(
    [
      {
        role: "system",
        content: `You are an Australian property investment research assistant. Provide general information only — never financial advice.

Respond with JSON matching this schema:
- rating: "Good" | "Moderate" | "High Risk"
- summary: string (property + financial overview)
- strengths: string[]
- risks: string[]
- questions_to_ask_agent: string[]
- due_diligence_checklist: string[]
- final_recommendation: string
- area_analysis: {
    summary: string (2-3 sentences synthesizing suburb trends and amenities),
    investment_outlook: string,
    lifestyle_score: number (1-10),
    family_appeal: string,
    rental_market: string,
    location_highlights: string[] (3-5 bullets),
    amenity_insights: string[] (3-5 bullets referencing nearby schools, restaurants, parks, transport, shopping)
  }

When areaContext is provided, you MUST analyze:
- yearlyMetrics price history and growth trends
- popularityIndex and rentalDemandIndex patterns
- vacancyRateEstimate and populationGrowthPct
- all nearby amenity categories (schools, restaurants, playgrounds, parks, transport, shopping)
Reference specific nearby place names and distances where helpful.
Do not invent amenities not present in areaContext.nearby.

${AI_DISCLAIMER}`,
      },
      {
        role: "user",
        content: JSON.stringify({
          property: {
            propertyTitle: input.propertyTitle,
            suburb: input.suburb,
            state: input.state,
            purchasePrice: input.purchasePrice,
            depositAmount: input.depositAmount,
            interestRate: input.interestRate,
            loanTermYears: input.loanTermYears,
            weeklyRent: input.weeklyRent,
            grossYield: input.grossYield,
            netYield: input.netYield,
            monthlyCashFlow: input.monthlyCashFlow,
            annualCashFlow: input.annualCashFlow,
            monthlyRepayment: input.monthlyRepayment,
            notes: input.notes,
          },
          areaContext,
        }),
      },
    ],
    { json: true },
  );

  return JSON.parse(content);
}
