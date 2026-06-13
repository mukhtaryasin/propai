---
name: propilot-ai-reports
description: OpenAI property report generation for PropPilot AI. Use when implementing or modifying AI report prompts, JSON schema, ratings, or disclaimer injection.
---

# PropPilot AI Reports

## Output schema (Zod)

```typescript
rating: "Good" | "Moderate" | "High Risk"
summary: string
strengths: string[]
risks: string[]
questions_to_ask_agent: string[]
due_diligence_checklist: string[]
final_recommendation: string
```

## Disclaimer (verbatim — required on all report UI and emails)

> This is general information only and is not financial, legal, or tax advice. Property investment involves risk. Speak with a licensed financial advisor, mortgage broker, accountant, conveyancer, or solicitor before making decisions.

## Implementation

- Server route: `src/app/api/ai/property-report/route.ts`
- Generator: `src/lib/openai/property-report.ts`
- Use `response_format: { type: "json_object" }` and validate with Zod
- Never expose OpenAI key to client
- Auth required on all AI routes

## Rating guidance

- **Good**: Positive cash flow or strong yield with manageable risks
- **Moderate**: Typical negative gearing or mixed signals
- **High Risk**: Significant cash-flow gap, oversupply, or data concerns
