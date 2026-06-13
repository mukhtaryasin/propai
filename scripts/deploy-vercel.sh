#!/usr/bin/env bash
# PropPilot AI — Vercel deployment script
# Prerequisites: vercel login, env vars configured in Vercel dashboard
set -euo pipefail

echo "Deploying PropPilot AI preview..."
npx vercel@latest deploy --yes

echo ""
echo "After preview smoke test, promote to production:"
echo "  npx vercel@latest deploy --prod --yes"
echo ""
echo "Required env vars (see .env.example):"
echo "  NEXT_PUBLIC_SITE_URL, NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY"
echo "  SUPABASE_SERVICE_ROLE_KEY, OPENAI_API_KEY, RESEND_API_KEY"
echo "  NEXT_PUBLIC_GOOGLE_MAPS_API_KEY"
