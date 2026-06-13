# PropPilot AI — Cursor Build Task

## 1. Project Summary

Build a modern AI-powered Australian property investment research platform called **PropPilot AI**.

The app helps users analyse investment properties, compare suburbs, estimate cash flow, generate AI investment reports, save properties, and track a simple property portfolio.

Target users:
- First-time Australian property investors
- Existing property investors
- Mortgage brokers
- Buyer agents
- Accountants and advisors

Core value proposition:
> PropPilot AI helps Australian investors make smarter property decisions using cash-flow calculators, suburb insights, Google Maps data, and AI-generated investment reports.

---

## 2. Tech Stack

Use the following stack:

- **Framework:** Next.js latest stable version with App Router
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **UI Components:** shadcn/ui
- **Icons:** lucide-react
- **Database:** Supabase Postgres
- **Auth:** Supabase Auth with Google OAuth
- **Storage:** Supabase Storage for report files and uploaded documents
- **AI:** OpenAI API
- **Email:** Resend
- **Hosting:** Vercel
- **Payments:** Stripe, but create as placeholder for Phase 2
- **Maps:** Google Maps Platform, Places API, Geocoding API
- **Charts:** Recharts
- **Forms:** React Hook Form + Zod
- **Error Tracking:** Sentry placeholder
- **Analytics:** PostHog placeholder
- **Rate Limiting:** Upstash Redis placeholder

---

## 3. Design Direction

Create a minimal, modern, premium SaaS interface.

Style:
- Clean fintech-style UI
- White/off-white background
- Soft borders
- Large spacing
- Rounded cards
- Minimal shadows
- Dark charcoal text
- One strong accent colour
- Mobile-first responsive layout

Suggested design tokens:
- Font: Geist or Inter
- Background: `#F8FAFC`
- Card background: `#FFFFFF`
- Text primary: `#111827`
- Text secondary: `#6B7280`
- Border: `#E5E7EB`
- Accent: Emerald or Indigo

Avoid:
- Cluttered dashboards
- Too many colours
- Heavy gradients
- Overcomplicated navigation

---

## 4. Main Pages

Create these routes:

```txt
/                         Landing page
/login                    Login page
/dashboard                User dashboard
/analyzer                 Property investment calculator
/suburbs                  Suburb research page
/compare                  Compare suburbs/properties
/reports                  Saved AI reports
/reports/[id]             Single report view
/portfolio                Portfolio tracker
/watchlist                Saved suburbs/properties
/settings                 Account settings
/settings/billing         Billing placeholder
/admin                    Admin dashboard placeholder
```

---

## 5. Landing Page Requirements

The landing page should include:

### Hero Section
Headline:
> AI Property Investment Research for Australian Investors

Subheadline:
> Analyse cash flow, compare suburbs, generate AI reports, and track your property portfolio in one simple dashboard.

CTA buttons:
- Start Free
- View Demo Report

### Feature Cards
Show 4 cards:
1. Property Cash-Flow Analysis
2. AI Suburb Comparison
3. Investment Report Generator
4. Portfolio Tracker

### Demo Report Preview
Create a mock investment report preview card with:
- Property price
- Weekly rent
- Gross yield
- Monthly cash flow
- AI rating

### Pricing Preview
Create 3 plans:
- Free — 3 analyses/month
- Investor — $49/month
- Pro — $149/month

### Final CTA
Text:
> Make better property decisions before you buy.

---

## 6. Authentication

Implement Supabase Auth.

Required auth features:
- Google OAuth login
- Email login placeholder
- Protected dashboard routes
- User profile creation after signup
- Logout

Create middleware to protect these routes:

```txt
/dashboard
/analyzer
/suburbs
/compare
/reports
/portfolio
/watchlist
/settings
```

After login, redirect users to `/dashboard`.

---

## 7. Database Schema

Create Supabase SQL migration for these tables.

### profiles
```sql
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  avatar_url text,
  role text default 'user',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
```

### properties
```sql
create table properties (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  title text not null,
  address text,
  suburb text,
  state text,
  postcode text,
  property_type text,
  purchase_price numeric,
  deposit_amount numeric,
  loan_amount numeric,
  interest_rate numeric,
  loan_term_years int default 30,
  weekly_rent numeric,
  council_rates_annual numeric,
  insurance_annual numeric,
  strata_annual numeric,
  maintenance_annual numeric,
  latitude numeric,
  longitude numeric,
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
```

### property_analyses
```sql
create table property_analyses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  property_id uuid references properties(id) on delete cascade,
  gross_yield numeric,
  net_yield numeric,
  monthly_repayment numeric,
  monthly_income numeric,
  monthly_expenses numeric,
  monthly_cash_flow numeric,
  annual_cash_flow numeric,
  ai_rating text,
  ai_summary text,
  risk_notes text,
  created_at timestamptz default now()
);
```

### suburb_reports
```sql
create table suburb_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  suburb text not null,
  state text,
  postcode text,
  median_house_price numeric,
  median_unit_price numeric,
  gross_yield numeric,
  vacancy_rate numeric,
  population_growth numeric,
  nearby_schools jsonb,
  nearby_transport jsonb,
  nearby_shops jsonb,
  latitude numeric,
  longitude numeric,
  ai_summary text,
  created_at timestamptz default now()
);
```

### ai_reports
```sql
create table ai_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  property_id uuid references properties(id) on delete set null,
  suburb_report_id uuid references suburb_reports(id) on delete set null,
  title text not null,
  report_type text not null,
  content jsonb not null,
  summary text,
  created_at timestamptz default now()
);
```

### portfolio_items
```sql
create table portfolio_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  property_id uuid references properties(id) on delete set null,
  name text not null,
  purchase_price numeric,
  current_value numeric,
  loan_balance numeric,
  weekly_rent numeric,
  monthly_expenses numeric,
  purchase_date date,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
```

### watchlists
```sql
create table watchlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  item_type text not null,
  item_name text not null,
  suburb text,
  state text,
  notes text,
  created_at timestamptz default now()
);
```

### email_logs
```sql
create table email_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  email text not null,
  subject text not null,
  status text,
  resend_id text,
  created_at timestamptz default now()
);
```

Enable RLS on all user tables.

Create policies so users can only select, insert, update, and delete their own records.

---

## 8. Dashboard Features

Create dashboard cards:

1. Saved Properties
2. Reports Generated
3. Watchlist Items
4. Estimated Monthly Cash Flow

Create sections:
- Recent AI Reports
- Saved Properties
- Quick Actions

Quick action buttons:
- Analyse Property
- Research Suburb
- Compare Suburbs
- Add Portfolio Property

---

## 9. Property Analyzer

Create a form with these fields:

Required:
- Property title
- Suburb
- State
- Purchase price
- Deposit amount
- Interest rate
- Loan term
- Weekly rent

Optional:
- Council rates annual
- Insurance annual
- Strata/body corporate annual
- Maintenance annual
- Notes

Calculations:
- Loan amount = purchase price - deposit
- Monthly repayment using standard amortisation formula
- Monthly rental income = weekly rent × 52 / 12
- Monthly expenses = annual expenses / 12
- Gross yield = annual rent / purchase price × 100
- Net yield = net annual income / purchase price × 100
- Monthly cash flow = monthly rental income - monthly repayment - monthly expenses
- Annual cash flow = monthly cash flow × 12

Display results in:
- Summary cards
- Simple chart
- AI summary card

Add buttons:
- Save Property
- Generate AI Report
- Email Report

---

## 10. OpenAI Integration

Create server-side API route:

```txt
/api/ai/property-report
```

Input:
- Property analysis data
- User notes
- Suburb info if available

Output structured JSON:

```json
{
  "rating": "Good / Moderate / High Risk",
  "summary": "string",
  "strengths": ["string"],
  "risks": ["string"],
  "questions_to_ask_agent": ["string"],
  "due_diligence_checklist": ["string"],
  "final_recommendation": "string"
}
```

Important:
- Never present AI as financial advice.
- Always include disclaimer:
  > This report is general information only and is not financial advice. Speak with a licensed financial advisor, mortgage broker, accountant, or conveyancer before making investment decisions.

---

## 11. Google Maps Integration

Add Google Maps features:

### Places Autocomplete
Use it in:
- Property address field
- Suburb search field

### Map Display
On suburb and property pages, show:
- Property marker
- Suburb location marker
- Nearby schools
- Nearby train stations
- Nearby shopping centres

### Nearby Search Categories
Fetch nearby:
- Schools
- Train stations
- Hospitals
- Shopping centres
- Parks

Store nearby results as JSONB in `suburb_reports`.

Use environment variable:

```env
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=
```

---

## 12. Suburb Research Page

User enters suburb and state.

Show:
- Map
- Suburb summary
- Nearby amenities
- Placeholder cards for property data

Cards:
- Median house price placeholder
- Median unit price placeholder
- Rental yield placeholder
- Vacancy rate placeholder
- Population growth placeholder

Important:
In MVP, use manually entered or placeholder data if no paid property API exists yet.

Add AI suburb summary:
- Best for families
- Best for rental yield
- Growth potential
- Risk notes

---

## 13. Compare Page

Allow user to compare up to 3 suburbs or properties.

Create comparison table:
- Price
- Rent
- Yield
- Cash flow
- Growth notes
- Risk notes
- Amenities
- AI recommendation

Add CTA:
- Generate Comparison Report

---

## 14. Reports Page

Show all saved reports in card layout.

Each report card:
- Title
- Report type
- Date created
- Short summary
- View button

Single report page:
- Clean report layout
- AI summary
- Numbers table
- Risks
- Strengths
- Questions to ask agent
- Due diligence checklist
- Disclaimer

Add export placeholder:
- Export PDF coming soon

---

## 15. Portfolio Tracker

Allow user to add properties they already own.

Fields:
- Name
- Purchase price
- Current value
- Loan balance
- Weekly rent
- Monthly expenses
- Purchase date

Calculate:
- Equity = current value - loan balance
- Monthly income
- Monthly cash flow
- Total portfolio value
- Total debt
- Total equity

Show charts:
- Portfolio value
- Equity
- Cash flow

---

## 16. Watchlist

Allow users to save:
- Suburbs
- Properties

Fields:
- Item type
- Item name
- Suburb
- State
- Notes

Show watchlist as cards.

---

## 17. Resend Email Integration

Create API route:

```txt
/api/email/send-report
```

Send user an email with:
- Report title
- Summary
- Main metrics
- Link to report
- Disclaimer

Use React Email templates if possible.

Environment variable:

```env
RESEND_API_KEY=
```

---

## 18. Environment Variables

Create `.env.example`:

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000

NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

OPENAI_API_KEY=
RESEND_API_KEY=

NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=

STRIPE_SECRET_KEY=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_WEBHOOK_SECRET=

SENTRY_DSN=
NEXT_PUBLIC_POSTHOG_KEY=
NEXT_PUBLIC_POSTHOG_HOST=
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
```

---

## 19. Security Requirements

- All AI and email calls must run server-side only.
- Never expose secret keys to the client.
- Use Supabase RLS.
- Validate all API inputs with Zod.
- Add rate limiting placeholder for AI routes.
- Add error handling for all API routes.
- Add loading states and empty states.
- Add auth checks on server-side routes.

---

## 20. Components to Create

Create reusable components:

```txt
components/layout/app-shell.tsx
components/layout/sidebar.tsx
components/layout/top-nav.tsx
components/ui/stat-card.tsx
components/ui/empty-state.tsx
components/ui/loading-card.tsx
components/property/property-form.tsx
components/property/property-results.tsx
components/property/cashflow-chart.tsx
components/reports/report-card.tsx
components/reports/report-view.tsx
components/maps/google-map.tsx
components/maps/place-autocomplete.tsx
components/portfolio/portfolio-summary.tsx
components/portfolio/portfolio-form.tsx
```

---

## 21. Build Phases

### Phase 1 — MVP
Build first:
1. Project setup
2. Landing page
3. Supabase auth with Google
4. Dashboard shell
5. Property analyzer
6. Save property analysis
7. Generate AI report
8. Save reports
9. Email report with Resend

### Phase 2
Build next:
1. Google Maps autocomplete
2. Suburb research page
3. Nearby amenities
4. Compare page
5. Watchlist
6. Portfolio tracker

### Phase 3
Build later:
1. Stripe subscriptions
2. PDF export
3. Paid property data API
4. Broker referral system
5. Advanced due diligence upload analysis
6. Admin analytics

---

## 22. Cursor Implementation Instructions

Work step by step.

Do not build everything in one large change.

Recommended Cursor task order:

1. Create Next.js app structure with Tailwind and shadcn/ui.
2. Create landing page.
3. Add Supabase client/server helpers.
4. Add Google login.
5. Create protected app layout.
6. Create dashboard page.
7. Create database migration SQL.
8. Create property analyzer form and calculations.
9. Save property and analysis to Supabase.
10. Add OpenAI report generation API.
11. Save AI report to Supabase.
12. Create reports list and report detail page.
13. Add Resend email report API.
14. Add Google Maps autocomplete and map components.
15. Add suburb research page.
16. Add compare page.
17. Add portfolio tracker.
18. Add watchlist.
19. Add loading, error, and empty states.
20. Prepare for Vercel deployment.

---

## 23. Important Business Disclaimer

Every report and AI answer must include this disclaimer:

> This is general information only and is not financial, legal, or tax advice. Property investment involves risk. Speak with a licensed financial advisor, mortgage broker, accountant, conveyancer, or solicitor before making decisions.

---

## 24. Success Criteria

The MVP is complete when:

- User can sign in with Google
- User can access dashboard
- User can enter property details
- App calculates investment metrics
- User can generate AI report
- User can save report
- User can view saved reports
- User can email report to themselves
- UI is responsive and professional
- App is ready to deploy on Vercel

