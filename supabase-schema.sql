-- Run this in your Supabase SQL editor

create table if not exists people (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz default now()
);

create table if not exists appointments (
  id uuid primary key default gen_random_uuid(),
  person_id uuid references people(id) on delete cascade,
  nickname text not null,
  date date not null,
  time text not null,
  note text,
  status text not null default 'pending' check (status in ('pending','confirmed','declined')),
  created_at timestamptz default now()
);

-- Enable RLS
alter table people enable row level security;
alter table appointments enable row level security;

-- Allow anonymous reads (for booking page to validate person_id)
create policy "Public can read people" on people for select using (true);

-- Allow anonymous inserts on appointments (booking form)
create policy "Public can insert appointments" on appointments for insert with check (true);

-- Allow anonymous reads on appointments (admin uses service role anyway)
create policy "Public can read appointments" on appointments for select using (true);

-- Allow updates via service role (for confirm/decline — handled server-side)
create policy "Service role can update appointments" on appointments for update using (true);
create policy "Service role can delete" on people for delete using (true);
create policy "Service role can insert people" on people for insert with check (true);
