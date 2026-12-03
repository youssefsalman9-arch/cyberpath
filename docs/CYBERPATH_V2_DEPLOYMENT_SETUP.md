# CyberPath 2.0 deployment setup

The legacy site remains preserved. Deploy only from `cyberpath-v2-foundation`. Never merge this branch into `main` as part of setup.

## Supabase database
Run these files in order in the Supabase SQL Editor (or apply them through the Supabase migration workflow):
1. `supabase/migrations/202612030001_cyberpath_v2.sql`
2. `supabase/migrations/202612030002_certificate_verification.sql`
3. `supabase/migrations/202612030003_integrity_and_profile_permissions.sql`

After creating your own account, grant the first administrator role by running this statement with that account's exact email address:
```sql
update public.cp_profiles
set role = 'admin'
where email = 'YOUR_ACCOUNT_EMAIL';
```
Replace the placeholder locally in Supabase SQL Editor; do not share account credentials or secrets. Confirm that exactly one row was updated.

## Vercel environment
In the `cyberpath-v2` Vercel project, keep these environment variables set for Production, Preview, and Development as appropriate:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (the Supabase publishable/anon key)

For the AI Learning Assistant, add this server-side variable:
- `OPENAI_API_KEY`
- Optional: `OPENAI_MODEL` (defaults to `gpt-4o-mini`)

Never prefix the OpenAI key with `NEXT_PUBLIC_`, put it in source code, or share it in chat. Redeploy after changing environment variables.

## Authentication
Email/password authentication is supported. If email confirmation is enabled, configure the Supabase Site URL to the deployed CyberPath 2.0 domain and add the exact `https://YOUR_DEPLOYED_DOMAIN/auth/callback` URL to Supabase's allowed redirect URLs.

Google sign-in is optional. To enable it, configure the Google provider credentials in Supabase and add the callback URL shown by Supabase to the Google OAuth client's authorized redirect URIs.

## Domain and sharing preview
Once the final production domain is confirmed, update the `siteUrl` constant in `src/app/layout.tsx` to that exact HTTPS domain, then deploy again. This controls canonical and Open Graph sharing metadata.

## Final smoke test
Verify each item on the deployed domain:
- Guest can open the legacy home page and published courses/resources.
- New account registration, email confirmation (if enabled), login, logout, and profile updates work.
- Course enrollment and lesson completion persist after refresh.
- Planner tasks and community posts/comments persist and respect ownership.
- AI assistant responds only after the server-side OpenAI key is configured.
- CTF and virtual-lab exercises behave as educational simulations.
- First admin can open the admin area; a normal student cannot.
- Admin can create a course/lesson/resource and issue a certificate only after all published lessons are completed.
- Public certificate verification returns valid/invalid results as expected.

Do not announce production readiness until this smoke test passes. A successful Vercel build alone does not prove that Supabase migrations, auth providers, or runtime features are configured.
