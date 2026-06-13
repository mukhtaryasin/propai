---
name: propilot-deploy
description: Vercel deployment workflow for PropPilot AI. Use when deploying, linking Vercel project, configuring env vars, or promoting preview to production.
---

# PropPilot Deploy

## Automatic deploy workflow

Run only after Unit Test Agent and Test Agent pass. **Auto Deploy Agent** handles preview deploys automatically via `npm run ship` (see `.cursor/skills/propilot-auto-deploy/SKILL.md`). Use this skill for manual production promotion or env troubleshooting.

```bash
npm run ship          # preview: unit + integration + vercel deploy
npm run ship:full     # includes E2E
npm run ship:prod     # production (explicit only)
npm run test:unit && npm run test:e2e && npx vercel@latest deploy --yes
```

After Supabase migration: deploy preview automatically, smoke test auth flows, then promote.

## Order (strict)

1. `vercel link` — link to Vercel project
2. Set env vars in Vercel (mirror `.env.example`) for Preview and Production
3. Configure Supabase auth redirect URLs for Vercel domains
4. `vercel deploy` — preview deployment
5. Smoke test: landing, login callback, analyzer, API routes
6. Promote to production

## Required env vars

```
NEXT_PUBLIC_SITE_URL
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
OPENAI_API_KEY
RESEND_API_KEY
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
```

## Post-deploy checks

- Google OAuth redirect works on preview URL
- `/api/ai/property-report` returns 401 without auth
- Supabase connection from server components works
- No secret keys in client bundle

## Skills to chain

- bootstrap, env-vars, deployments-cicd (built-in Vercel plugin skills)
