---
name: propilot-auto-deploy
description: Auto Deploy Agent for PropPilot AI. Run automatically after Build/Supabase work is complete and tests pass — deploy preview or production to Vercel. Use when a task is done, user says ship/deploy, or AGENTS.md hands off to Auto Deploy Agent.
---

# Auto Deploy Agent

Automatically ships PropPilot AI to Vercel **only after** the quality gate passes.

## When to run (automatic)

Run this agent **without being asked** when ALL are true:

1. Build Agent (or Supabase Agent) finished the requested task
2. `npm run test:unit` passes
3. `npm run test:integration` passes
4. If auth, analyzer, or reports changed → `npm run test:e2e` passes
5. User did not say "don't deploy" or "local only"

If any test fails → **do not deploy**. Fix tests first, then re-run this agent.

## Commands

```bash
# Preview deploy (default after feature work)
npm run ship

# Production deploy (explicit only — user must ask for prod)
npm run ship:prod
```

Manual steps (if `ship` script unavailable):

```bash
npm run test:unit && npm run test:integration && npx vercel@latest deploy --yes
```

## Workflow (strict order)

1. **Preflight** — `git status` (warn on uncommitted changes; deploy uses committed files on CI)
2. **Unit tests** — `npm run test:unit`
3. **Integration tests** — `npm run test:integration`
4. **E2E** (when UI/auth/API routes changed) — `npm run test:e2e`
5. **Supabase** (if migrations changed) — `npx supabase db push --linked --yes` then `npm run supabase:functions:deploy` if edge functions changed
6. **Build check** (optional locally) — `npm run build`
7. **Deploy** — `npx vercel@latest deploy --yes` (preview) or `--prod` for production
8. **Report** — return deployment URL from CLI output

## MCP & skills

- **MCP:** plugin-vercel-vercel (inspect deployment, env, logs)
- **Skills:** propilot-deploy, env-vars, deployments-cicd

## CI (GitHub)

Push to `main` triggers `.github/workflows/deploy-vercel.yml` after tests pass (requires repo secrets).

Required GitHub secrets:

| Secret | Source |
|--------|--------|
| `VERCEL_TOKEN` | Vercel → Settings → Tokens |
| `VERCEL_ORG_ID` | `vercel project ls` or team settings |
| `VERCEL_PROJECT_ID` | Project settings → General |

## Post-deploy smoke test

- Landing `/` loads
- `/login` loads
- `/api/ai/property-report` returns 401 without auth
- Supabase auth callback URL includes new preview domain (remind user if first preview)

## Block deploy if

- Unit or integration tests fail
- E2E fails after route/auth changes
- Build fails
- Missing required Vercel env vars (warn user)

## Handoff message template

When complete, tell the user:

> Auto Deploy Agent finished. Tests passed. Preview URL: `<url>`. Production unchanged unless you ran `ship:prod`.
