create table extractions (
  id text primary key,
  account_id text not null references accounts(id) on delete cascade,
  status text not null check (status in ('processing', 'completed', 'failed')),
  preset text,
  pages integer not null,
  data jsonb,
  sources jsonb,
  warnings jsonb,
  error jsonb,
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  expires_at timestamptz not null default now() + interval '7 days'
);
create index extractions_account_time on extractions (account_id, created_at desc);
