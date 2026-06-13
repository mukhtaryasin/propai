---
name: propilot-supabase
description: Supabase workflow for PropPilot AI — migrations, RLS, auth, types. Use when working with database schema, Supabase Auth, Google OAuth setup, or debugging data access. Uses user-supabase MCP.
---

# PropPilot Supabase

**Project ref:** `sqfjblghybhxsrilnrbx` (in `supabase/.project-ref` and `.cursor/mcp.json`)

Use MCP server `supabase` (or `user-supabase` in agent context). Always pass `project_id: "sqfjblghybhxsrilnrbx"` to database tools.

1. Call MCP `list_tables` to inspect existing structure
2. Write SQL in `supabase/migrations/`
3. Apply via MCP `apply_migration`
4. Run MCP `generate_typescript_types` → update `src/types/database.ts`
5. Run MCP `get_advisors` and fix security warnings

## Automatic migration workflow

When any file in `supabase/migrations/` is added or changed:

1. `list_tables` — inspect current schema (MCP) or `supabase migration list --linked` (CLI)
2. Apply migration:
   - **MCP:** `apply_migration` with project ref from `supabase/.project-ref`
   - **CLI fallback:** `supabase db push --yes` (requires `supabase link`)
3. Regenerate types:
   - **MCP:** `generate_typescript_types` → `src/types/database.ts`
   - **CLI fallback:** `supabase gen types typescript --linked > src/types/database.ts` (PowerShell: redirect stderr separately)
4. Append row type aliases at bottom of `database.ts` if app imports them (`PortfolioItem`, etc.)
5. `get_advisors` type=security — fix warnings (MCP)
6. Hand off to **Unit Test Agent** → `npm run test:unit`
7. Hand off to **Deploy Agent** → `npm run test:e2e && npx vercel deploy --yes`

## Email auth setup

1. Enable Email provider in Supabase Dashboard → Authentication → Providers
2. Enable email confirmations for sign-up
3. Set redirect URLs for `/auth/callback`
4. Configure email templates (confirm signup, reset password)

## Google OAuth setup

1. Enable Google provider in Supabase Dashboard → Authentication → Providers
2. Add redirect URLs:
   - `http://localhost:3000/auth/callback`
   - `https://<vercel-domain>/auth/callback`
   - `https://*.vercel.app/auth/callback` (preview)
3. Set Site URL in Supabase Auth settings

## RLS rules

- All 8 user tables have RLS enabled
- Users select/insert/update/delete only rows where `user_id = auth.uid()`
- Profiles: `id = auth.uid()`

## MCP tools

- `list_tables`, `apply_migration`, `generate_typescript_types`, `get_advisors`, `get_logs`
