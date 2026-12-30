-- TAKSH events, admin access and poster storage.
-- Run with `supabase db push`, or paste this file into the Supabase SQL Editor once.

-- Users in this table can manage events. A signed-up user has no access until a row is added here.
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

create function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

create table public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (name <> ''),
  category text not null default '',
  tagline text not null default '',
  summary text not null default '',
  about text not null default '',
  details text not null default '',
  prize text not null default '',
  poster_url text,
  unstop_url text check (unstop_url ~ '^https://([a-z0-9-]+\.)*unstop\.com(/|$)'),
  -- Each of these is a list of {"title": text, "detail": text}.
  schedule jsonb not null default '[]' check (jsonb_typeof(schedule) = 'array'),
  prizes jsonb not null default '[]' check (jsonb_typeof(prizes) = 'array'),
  announcements jsonb not null default '[]' check (jsonb_typeof(announcements) = 'array'),
  contacts jsonb not null default '[]' check (jsonb_typeof(contacts) = 'array'),
  faqs jsonb not null default '[]' check (jsonb_typeof(faqs) = 'array'),
  rules text[] not null default '{}',
  sort_order int not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.events enable row level security;

revoke all on public.events from anon, authenticated;
grant select on public.events to anon;
grant select, insert, update, delete on public.events to authenticated;

create policy "Anyone reads published events" on public.events
  for select to anon, authenticated using (published);
create policy "Admins manage events" on public.events
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- Posters: public to read, admins upload.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('posters', 'posters', true, 4194304, array['image/png', 'image/jpeg', 'image/webp']);

create policy "Admins upload posters" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'posters' and (select public.is_admin()));

-- The two events that were hard-coded on the site.
insert into public.events
  (slug, name, category, tagline, summary, details, prize, poster_url, schedule, rules, sort_order, published)
values
  (
    'ventureforge', 'VentureForge', 'Entrepreneurship', 'From problem to venture.',
    'Identify a real-world problem and develop a viable, scalable startup idea from zero to pitch-ready.',
    'Teams of 2–4 · NST Pune', '₹1,00,000', '/posters/venture-forge.webp',
    '[{"title": "Idea submission", "detail": "Online"},
      {"title": "Venture presentation", "detail": "Online"},
      {"title": "Grand finale", "detail": "Top 6 teams · NST Pune"}]',
    array[
      'Teams of 2–4 · Online preliminaries · Offline finals at NST Pune.',
      'Original problem statement, market validation, and revenue/impact model required.',
      'Top 6 shortlisted teams pitch live before founders and investors.'
    ], 1, true
  ),
  (
    'brandstorm', 'BrandStorm', 'Marketing', 'Build the brand. Win the market.',
    'Craft an unforgettable positioning, go-to-market campaign, and market narrative for a breakthrough product.',
    'Teams of 2–4 · NST Pune', '₹40,000', '/posters/brand-storm.webp',
    '[{"title": "Campaign concept", "detail": "Online"},
      {"title": "GTM & creative pitch", "detail": "Online"},
      {"title": "Grand finale", "detail": "Top 6 teams · NST Pune"}]',
    array[
      'Teams of 2–4 · Online preliminaries · Offline finals at NST Pune.',
      'Evaluated on market insight, distribution strategy, and creative execution.',
      'Prize pool figures represent proposed competition awards.'
    ], 2, true
  );
