# London College Nansana website

The site runs as a Next.js App Router application with React and Tailwind CSS. Routes are `/`, `/about`, `/academics`, `/admissions`, `/students`, `/news`, `/contact`, `/resources`, and `/admin`. Run `npm install`, copy `.env.example` to `.env.local`, add the Supabase project URL and publishable key, then run `npm run dev`.

## Supabase setup

1. Apply `supabase/migrations/20261217000100_lcn_school.sql` in the Supabase SQL editor or with the Supabase CLI.
2. In Supabase Auth, create staff accounts. Public sign-up is not exposed by the website.
3. Add each staff account to the `public.admin_users` table from the SQL editor, using the account's Auth user UUID: `insert into public.admin_users (user_id) values ('AUTH-USER-UUID');`.
4. Configure the Auth site's URL and allowed redirect URLs for local and deployed domains.

The migration creates public read access for school content, public form submissions, admin-only access to submitted records and content management, and an `lcn-media` Storage bucket. RLS is enabled on all public tables. Never put a Supabase secret/service-role key in a `NEXT_PUBLIC_` variable.

All school pages live under `app/` as React components; there are no HTML page files. Tailwind CSS provides utility styling alongside the migrated component styles. API handlers for content, uploads, public forms, the admin dashboard, and health checks also live under `app/api/` and use the Supabase server client and the same RLS policies.
