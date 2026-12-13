-- BriefReady Round 3: Supabase / PostgreSQL Schema for Opt-In Shareable Review Links
-- Run this once in your Supabase SQL Editor when enabling hosted PostgreSQL persistence.

create table if not exists public.shared_briefs (
  token text primary key,
  brief_data jsonb not null,
  previous_brief jsonb,
  sign_off jsonb not null default '{
    "client": { "signed": false, "name": "", "note": "", "signedAt": null },
    "developer": { "signed": false, "name": "", "note": "", "signedAt": null }
  }'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create index if not exists idx_shared_briefs_expires_at
  on public.shared_briefs (expires_at);

-- Keep direct public/anon access locked down; BriefReady's backend uses service_role
alter table public.shared_briefs enable row level security;
