# CyberPath 2.0 deployment setup

The legacy site remains preserved. Deploy only from `cyberpath-v2-foundation`.

## Supabase
1. Run migrations in order:
   - `supabase/migrations/202612030001_cyberpath_v2.sql`
   - `supabase/migrations/202612030002_certificate_verification.sql`
   - `supabase/migrations/202612030003_integrity_and_profile_permissions.sql`
2. Keep the existing public Supabase URL and publishable/anon key in Vercel environment variables.
3. Do not expose a service-role key in browser code.

## AI Learning Assistant
Add these as server-side Vercel environment variables (Production and Preview as needed):
- `OPENAI_API_KEY`
- Optional: `OPENAI_MODEL` (defaults to `gpt-4o-mini`)

Never prefix the API key with `NEXT_PUBLIC_`.

## Google sign-in
Enable Google as an Auth provider in Supabase and configure its OAuth client credentials. Add the deployed site's `/auth/callback` URL to the allowed redirect URLs and the OAuth provider's authorized redirect URI as shown by Supabase.

## Final verification
Test login, profile updates, published catalog access, lesson progress, planner tasks, community posts/comments, certificates and certificate verification, admin-only access, and guest access before announcing production readiness.
