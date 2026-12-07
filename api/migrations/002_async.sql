-- Long documents are read in the background: the request is stored, a worker reads it, and the
-- caller polls for the result or is called back.
alter table extractions
  add column schema text,                               -- the caller's `schema` field, as sent
  add column pages_processed integer not null default 0,
  add column webhook_url text,
  add column attempts integer not null default 0,
  add column locked_until timestamptz,                  -- a worker holds the job until this time
  add column input_tokens bigint,                       -- what the model used, for cost tracking
  add column output_tokens bigint;
create index extractions_queue on extractions (created_at) where status = 'processing';

-- The uploaded file of a queued extraction. Deleted as soon as the extraction finishes.
create table extraction_files (
  extraction_id text primary key references extractions(id) on delete cascade,
  content bytea not null
);

-- The secret each account's callbacks are signed with.
create table webhook_secrets (
  account_id text primary key references accounts(id) on delete cascade,
  secret text not null,
  created_at timestamptz not null default now()
);

-- One row per callback to send; retried until it is accepted or the attempts run out.
create table webhook_deliveries (
  id text primary key,
  extraction_id text not null references extractions(id) on delete cascade,
  account_id text not null references accounts(id) on delete cascade,
  url text not null,
  event text not null,
  attempts integer not null default 0,
  next_attempt_at timestamptz default now(),            -- null once delivered or given up
  delivered_at timestamptz,
  last_status integer,
  last_error text,
  created_at timestamptz not null default now()
);
create index webhook_deliveries_due on webhook_deliveries (next_attempt_at) where next_attempt_at is not null;
