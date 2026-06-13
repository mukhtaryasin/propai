---
name: propilot-mvp-build
description: Step-by-step MVP build checklist for PropPilot AI. Use when implementing Phase 1 features — landing, auth, dashboard, analyzer, AI reports, email. Guards against building Phase 2 features during MVP.
---

# PropPilot MVP Build

## MVP Checklist

- [ ] Landing page at `/` with hero, features, demo preview, pricing, CTA
- [ ] Supabase helpers in `src/lib/supabase/`
- [ ] Google OAuth at `/login` + middleware protecting app routes
- [ ] App shell with sidebar and top nav
- [ ] Dashboard at `/dashboard` with stat cards and quick actions
- [ ] Property analyzer at `/analyzer` with calculations and chart
- [ ] Save property + analysis to Supabase
- [ ] `/api/ai/property-report` with OpenAI structured JSON
- [ ] Reports list `/reports` and detail `/reports/[id]`
- [ ] `/api/email/send-report` with Resend
- [ ] Loading, empty, and error states

## Do NOT build in MVP

- Stripe billing (placeholder only)
- PDF export
- Paid property data API
- Full admin analytics

## Key files

- Calculations: `src/lib/calculations/property.ts`
- Schemas: `src/lib/validations/schemas.ts`
- Constants/disclaimer: `src/lib/constants.ts`
