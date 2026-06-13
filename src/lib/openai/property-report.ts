import OpenAI from "openai";
import { propertyReportSchema } from "@/lib/validations/schemas";
import { AI_DISCLAIMER } from "@/lib/constants";

function getOpenAI() {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error("OPENAI_API_KEY is not configured");
  return new OpenAI({ apiKey: key });
}

export async function generatePropertyReport(input: {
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
  areaContext?: Record<string, unknown> | null;
}) {
  const openai = getOpenAI();
  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: `You are an Australian property investment research assistant. Provide general information only — never financial advice.

Respond with JSON: rating (Good/Moderate/High Risk), summary, strengths[], risks[], questions_to_ask_agent[], due_diligence_checklist[], final_recommendation, area_analysis { summary, investment_outlook, lifestyle_score (1-10), family_appeal, rental_market, location_highlights[], amenity_insights[] }.

When areaContext is provided, analyze yearlyMetrics, nearby amenities, vacancy and population trends. Reference specific nearby places. ${AI_DISCLAIMER}`,
      },
      {
        role: "user",
        content: JSON.stringify({
          property: input,
          areaContext: input.areaContext ?? null,
        }),
      },
    ],
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) throw new Error("No response from OpenAI");

  const parsed = propertyReportSchema.parse(JSON.parse(content));
  return parsed;
}
