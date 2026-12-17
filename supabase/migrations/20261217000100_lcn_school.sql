create extension if not exists pgcrypto;

create table public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.gallery (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  image_url text not null,
  category text,
  description text,
  created_at timestamptz not null default now()
);
create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  event_date date not null,
  event_time text,
  location text,
  image_url text,
  created_at timestamptz not null default now()
);
create table public.news (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null,
  image_url text,
  posted_date date not null,
  created_at timestamptz not null default now()
);
create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null,
  posted_date date not null,
  created_at timestamptz not null default now()
);
create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  subject text not null,
  message text not null,
  created_at timestamptz not null default now()
);
create table public.applications (
  id uuid primary key default gen_random_uuid(),
  student_name text not null,
  dob date not null,
  gender text not null,
  class_applying text not null,
  parent_name text not null,
  parent_phone text not null,
  parent_email text,
  address text not null,
  previous_school text,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
alter table public.gallery enable row level security;
alter table public.events enable row level security;
alter table public.news enable row level security;
alter table public.announcements enable row level security;
alter table public.contact_messages enable row level security;
alter table public.applications enable row level security;

grant select on public.admin_users to authenticated;
grant select on public.gallery, public.events, public.news, public.announcements to anon, authenticated;
grant insert on public.contact_messages, public.applications to anon, authenticated;
grant select, insert, update, delete on public.gallery, public.events, public.news, public.announcements to authenticated;
grant select on public.contact_messages, public.applications to authenticated;

create policy "admins can verify their own membership" on public.admin_users
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "public can read gallery" on public.gallery for select to anon, authenticated using (true);
create policy "public can read events" on public.events for select to anon, authenticated using (true);
create policy "public can read news" on public.news for select to anon, authenticated using (true);
create policy "public can read announcements" on public.announcements for select to anon, authenticated using (true);

create policy "admins manage gallery" on public.gallery for all to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid())))
  with check (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid())));
create policy "admins manage events" on public.events for all to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid())))
  with check (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid())));
create policy "admins manage news" on public.news for all to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid())))
  with check (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid())));
create policy "admins manage announcements" on public.announcements for all to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid())))
  with check (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid())));

create policy "public can submit contact messages" on public.contact_messages
  for insert to anon, authenticated with check (true);
create policy "admins can read contact messages" on public.contact_messages for select to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid())));
create policy "public can submit applications" on public.applications
  for insert to anon, authenticated with check (true);
create policy "admins can read applications" on public.applications for select to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid())));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('lcn-media', 'lcn-media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy "admins upload school images" on storage.objects for insert to authenticated
  with check (
    bucket_id = 'lcn-media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and exists (select 1 from public.admin_users a where a.user_id = (select auth.uid()))
  );
create policy "admins delete school images" on storage.objects for delete to authenticated
  using (
    bucket_id = 'lcn-media'
    and exists (select 1 from public.admin_users a where a.user_id = (select auth.uid()))
  );
