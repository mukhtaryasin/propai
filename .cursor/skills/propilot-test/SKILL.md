---
name: propilot-test
description: Playwright E2E and agent verification for PropPilot AI. Use when testing, verifying flows, or checking MVP success criteria.
---

# PropPilot Test

## Run Playwright

```bash
npx playwright test
```

## Critical E2E scenarios

1. Landing page renders hero, features, pricing, CTAs
2. `/login` shows Google OAuth button
3. Analyzer form calculates and displays metrics
4. Demo report at `/reports/demo` renders disclaimer
5. Protected routes redirect to `/login` when unauthenticated

## Agent verification checklist

After code changes, verify full user story:

- [ ] Browser: landing → login page loads
- [ ] Auth: Google OAuth callback → `/dashboard`
- [ ] Analyzer: submit form → metrics displayed
- [ ] API: generate report → row in `ai_reports`
- [ ] Reports: saved report visible at `/reports`
- [ ] Email: send report API returns success (with Resend configured)

## Block deploy if

- Playwright E2E fails on landing or auth redirect
- Build fails (`npm run build`)
- Disclaimer missing from report pages
