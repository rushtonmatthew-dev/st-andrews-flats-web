-- Marketing agent, phase 1. Run once in the Supabase SQL editor.

-- First-touch attribution on subscribers
alter table subscribers add column if not exists utm_source    text;
alter table subscribers add column if not exists utm_medium    text;
alter table subscribers add column if not exists utm_campaign  text;
alter table subscribers add column if not exists utm_content   text;
alter table subscribers add column if not exists referrer_host text;
alter table subscribers add column if not exists landing_path  text;

-- Experiments: one hypothesis, one variable, one primary metric
create table if not exists marketing_experiments (
  id          bigint generated always as identity primary key,
  hypothesis  text not null,
  variable    text not null,
  metric      text not null,
  status      text not null default 'running' check (status in ('planned','running','concluded','abandoned')),
  started_at  timestamptz not null default now(),
  ended_at    timestamptz,
  result      text,
  decision    text
);

-- Posts the agent drafts, queues for approval, publishes
create table if not exists marketing_posts (
  id             bigint generated always as identity primary key,
  channel        text not null,
  kind           text not null,
  content        text not null,
  image_url      text,
  status         text not null default 'draft' check (status in ('draft','approved','scheduled','posted','rejected','failed')),
  scheduled_for  timestamptz,
  posted_at      timestamptz,
  external_id    text,
  utm_campaign   text,
  listing_url    text,
  experiment_id  bigint references marketing_experiments(id),
  variant        text,
  created_at     timestamptz not null default now()
);

-- Metric snapshots per post over time
create table if not exists marketing_metrics (
  id           bigint generated always as identity primary key,
  post_id      bigint not null references marketing_posts(id) on delete cascade,
  captured_at  timestamptz not null default now(),
  reach        integer,
  impressions  integer,
  likes        integer,
  comments     integer,
  saves        integer,
  shares       integer,
  link_clicks  integer
);

create index if not exists marketing_posts_status_idx on marketing_posts (status, scheduled_for);
create index if not exists marketing_metrics_post_idx on marketing_metrics (post_id, captured_at);

-- Service-role only: no public policies
alter table marketing_experiments enable row level security;
alter table marketing_posts       enable row level security;
alter table marketing_metrics     enable row level security;
