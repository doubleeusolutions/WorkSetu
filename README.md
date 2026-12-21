# WorkSetu — Connecting Skills with Opportunities

A production-oriented, multilingual, mobile-first workforce marketplace web application built for skilled and unskilled workers (including interstate migrant workers in Kerala and across India), local customers, businesses, and contractors.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Radix UI primitives, Lucide React, Framer Motion, React Router DOM, TanStack Query, React Hook Form, Zod, Zustand, React i18next (English, Malayalam, Hindi, Bengali, Odia, Tamil), React Leaflet, Recharts.
- **Backend / Database:** Supabase (Auth, PostgreSQL + PostGIS, Realtime, Storage, Edge Functions, Row Level Security).
- **PWA & Deployment:** Web App Manifest, safe offline shell Service Worker (never caches private docs or PII), Vercel SPA configuration (`vercel.json`).

---

## 1. Local Setup Instructions

```bash
# 1. Install dependencies
npm install --legacy-peer-deps

# 2. Configure environment variables
cp .env.example .env.local

# 3. Start local development server
npm run dev
```

### Verification Commands
```bash
npm run typecheck
npm run lint
npm run test:run
npm run build
```

---

## 2. Supabase Setup Instructions

1. Create a Supabase project at https://supabase.com.
2. Enable the `postgis` and `pgcrypto` extensions (included in Migration 0001).
3. Apply the SQL migrations in order via Supabase SQL Editor or Supabase CLI (`supabase db push`):
   - `supabase/migrations/202612210001_extensions_and_core_schema.sql` (42 tables, constraints, PostGIS spatial indexes)
   - `supabase/migrations/202612210002_rls_policies.sql` (Row Level Security on all tables, admin & privacy guards)
   - `supabase/migrations/202612210003_functions_and_transactions.sql` (PostGIS search RPCs, transactional booking confirmation, double-booking prevention, review stats, admin stats)
   - `supabase/migrations/202612210004_storage_buckets.sql` (Public & private storage buckets + policies)
4. Run `supabase/seed/dev_seed.sql` to populate work categories, Kerala locations, and platform settings.
   - **Important:** Do not insert demo user records or fabricated reviews into production.
5. Deploy Edge Functions (optional/recommended):
   ```bash
   supabase functions deploy otp-guard
   supabase functions deploy signed-document-url
   supabase functions deploy payment-gateway-adapter
   ```
6. Grant Administrator Access securely via SQL (never selectable in UI):
   ```sql
   INSERT INTO public.workset_user_roles (user_id, role, status)
   VALUES ('<AUTH_USER_UUID>', 'admin', 'active');
   ```

---

## 3. SMS OTP Provider Configuration

WorkSetu uses real `+91` phone OTP via Supabase Auth (`supabase.auth.signInWithOtp`). Never use fake OTPs in production.

1. In Supabase Dashboard → **Authentication → Providers → Phone**, enable **Phone** authentication.
2. Configure a supported Indian-compatible SMS provider (e.g., **Twilio**, **MessageBird**, **Vonage**, or **MSG91** via custom hook/Edge Function).
3. Configure DLT-approved Sender ID and OTP templates as required by TRAI in India.
4. Set `VITE_ENABLE_DEMO_MODE=false` in production `.env` so development demo sign-in buttons are disabled.

---

## 4. Credentials & Services Requiring Configuration Before Production

| Integration | Environment Variable(s) | Status |
|---|---|---|
| Supabase Project | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Required for live Auth/DB/Storage/Realtime |
| SMS Provider (Twilio / MSG91) | Configured in Supabase Auth Dashboard | Required for live `+91` OTP delivery |
| Map Tiles & Geocoding | `VITE_MAP_TILE_URL`, `VITE_GEOCODING_API_URL` | Defaults to OpenStreetMap / Nominatim (use commercial SLA provider at high scale) |
| Razorpay Gateway (Future) | `VITE_RAZORPAY_KEY_ID`, Edge `RAZORPAY_KEY_SECRET` | Disabled by default (`VITE_ENABLE_MONETIZATION=false`) |
| Social Links (Optional) | `VITE_SOCIAL_*` | Shown in footer only when configured |

---

## 5. Vercel Deployment Instructions

1. Push the repository to GitHub/GitLab/Bitbucket.
2. Import the project in **Vercel** (`Framework Preset: Vite`).
3. Set Environment Variables in Vercel Project Settings (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_ENABLE_DEMO_MODE=false`).
4. Deploy (`vercel.json` is pre-configured for SPA routing and Service Worker cache headers).
