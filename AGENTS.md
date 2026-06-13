# PropPilot AI — Agent Guide

Australian property investment research SaaS. Full spec: [propilot-ai-task.md](propilot-ai-task.md)

## Agent Roles

### Build Agent (default)

- Implements features per phased plan
- Skills: propilot-mvp-build, nextjs, shadcn, ai-sdk
- Rules: all `.cursor/rules/`
- **After every code change:** hand off to Unit Test Agent, then Auto Deploy Agent when tests pass

### Supabase Agent

- **Trigger:** migrations, RLS, auth, types, schema debugging, any `supabase/migrations/` change
- **MCP:** `supabase` in `.cursor/mcp.json` — project `sqfjblghybhxsrilnrbx` (PropPilot-AI)
- **Tools:** `list_tables`, `apply_migration`, `generate_typescript_types`, `get_advisors`, `get_logs`, `execute_sql`

#### Connect Supabase MCP (one-time)

1. Copy `.cursor/mcp.json.example` → `.cursor/mcp.json` (already present if cloned with config)
2. **Cursor → Settings → Tools & MCP** — enable the **supabase** server (green = connected)
3. On first use, Cursor opens Supabase login — pick the org that owns **PropPilot-AI**
4. Verify: ask the agent to run `list_tables` for project `sqfjblghybhxsrilnrbx`

Project ref is also in `supabase/.project-ref`. App env must match: `NEXT_PUBLIC_SUPABASE_URL=https://sqfjblghybhxsrilnrbx.supabase.co`.

**Alternative (PAT / Windows npx):** see [Supabase MCP docs](https://supabase.com/docs/guides/getting-started/mcp). Use `--project-ref sqfjblghybhxsrilnrbx` to scope tools to this project only.
- **Skill:** propilot-supabase
- **Automatic workflow when DB changes:**
  1. `list_tables` — inspect current schema
  2. Apply new SQL via `apply_migration`
  3. `generate_typescript_types` → update `src/types/database.ts`
  4. `get_advisors` — fix security warnings
  5. Hand off to Unit Test Agent for schema-related tests
  6. Hand off to Deploy Agent for preview deploy

### Deploy Agent

- **Trigger:** "deploy", "ship", "production", "preview URL", after Supabase migration applied
- **MCP:** plugin-vercel-vercel
- **Skills:** propilot-deploy, bootstrap, env-vars, deployments-cicd
- **Automatic workflow:**
  1. Ensure Unit Test Agent passed (`npm run test:unit`)
  2. Ensure Test Agent E2E passed (`npm run test:e2e`)
  3. `vercel deploy` preview → smoke test auth + API
  4. Promote to production on success

### Auto Deploy Agent

- **Trigger:** Automatically when Build or Supabase Agent **completes** a task and all tests pass; also `npm run ship`, "auto deploy", "ship it"
- **Skill:** propilot-auto-deploy
- **Rule:** `.cursor/rules/auto-deploy-agent.mdc`
- **Script:** `npm run ship` (preview) · `npm run ship:full` (includes E2E) · `npm run ship:prod` (production, explicit only)
- **CI:** `.github/workflows/deploy-vercel.yml` deploys to Vercel production on push to `main` after tests pass
- **Automatic workflow:**
  1. Run `npm run test:unit` and `npm run test:integration`
  2. Run `npm run test:e2e` if auth, analyzer, or reports changed
  3. If Supabase migrations/functions changed → apply migration + deploy edge functions first
  4. Run `npm run ship` → Vercel **preview** URL
  5. Report deployment URL to the user
- **Do not deploy** if any test fails or user said "don't deploy"
- **GitHub secrets required for CI deploy:** `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`, plus app env vars for build

### Test Agent (E2E)

- **Trigger:** "test", "verify", "E2E", "does it work"
- **Skill:** propilot-test + verification (built-in)
- **Run:** `npm run test:e2e`
- Block deploy if MVP E2E scenarios fail

### Unit Test Agent

- **Trigger:** any code change, new feature, bug fix, schema change, auth change
- **Skill:** propilot-unit-test
- **Run:** `npm run test:unit`
- **Required:** add or update unit tests in `src/**/*.test.ts` for every change
- **Must run before:** Deploy Agent ships; Build Agent marks task complete
- Block deploy if unit tests fail

## Workflow: Ship a Change

```mermaid
flowchart LR
  BuildAgent[Build Agent] --> UnitTestAgent[Unit Test Agent]
  BuildAgent --> SupabaseAgent[Supabase Agent]
  SupabaseAgent --> UnitTestAgent
  UnitTestAgent --> TestAgent[Test Agent E2E]
  TestAgent --> AutoDeployAgent[Auto Deploy Agent]
  AutoDeployAgent --> VercelPreview[Vercel Preview]
  AutoDeployAgent --> CIMain[CI on main push]
  CIMain --> VercelProd[Vercel Production]
```

1. Build Agent → implement feature
2. Supabase Agent → apply migration (if DB changed)
3. Unit Test Agent → write tests + `npm run test:unit`
4. Test Agent → `npm run test:e2e` (when UI/auth/routes changed)
5. **Auto Deploy Agent** → `npm run ship` → Vercel preview URL
6. Push to `main` → GitHub Actions → Vercel production (if secrets configured)
7. Manual **Deploy Agent** → promote or troubleshoot production env

## Non-Negotiables

- Disclaimer on every AI report UI and email
- Server-side only for OpenAI, Resend, service role key
- Zod validation on all API inputs
- RLS on all user tables
- Email auth: verify email, forgot/reset password flows must stay working
- Motion animations on navigation and interactive elements (framer-motion)

## Project Structure

```
src/app/(app)/          — protected app pages
src/app/login/          — sign in
src/app/signup/         — create account
src/app/forgot-password/
src/app/reset-password/
src/app/verify-email/
src/components/auth/    — auth UI
src/components/motion/  — framer-motion wrappers
src/lib/auth/           — password strength
src/lib/validations/    — Zod schemas + *.test.ts
supabase/migrations/
e2e/                    — Playwright tests
.cursor/rules/
.cursor/skills/
scripts/ship.mjs
.github/workflows/
```
