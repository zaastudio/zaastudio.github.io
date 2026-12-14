-- Run this once in Supabase: SQL Editor > New query > paste > Run

create table if not exists public.rsvps (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(btrim(name)) between 2 and 80),
  attendance  text not null check (attendance in ('attending', 'declined')),
  guests      smallint not null default 1,
  message     text check (message is null or char_length(message) <= 500),
  created_at  timestamptz not null default now(),
  constraint guests_match check (
    (attendance = 'attending' and guests between 1 and 10) or
    (attendance = 'declined'  and guests = 0)
  )
);

create index if not exists rsvps_created_at_idx on public.rsvps (created_at desc);

-- Row Level Security: guests (anonymous visitors) may read and add, never edit or delete.
alter table public.rsvps enable row level security;

grant usage on schema public to anon;
grant select, insert on public.rsvps to anon;

drop policy if exists "Anyone can read the guestbook" on public.rsvps;
create policy "Anyone can read the guestbook"
  on public.rsvps for select to anon using (true);

drop policy if exists "Anyone can send an RSVP" on public.rsvps;
create policy "Anyone can send an RSVP"
  on public.rsvps for insert to anon with check (true);
