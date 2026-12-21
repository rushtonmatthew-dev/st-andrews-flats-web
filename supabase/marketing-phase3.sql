-- Phase 3: publishing support
alter table marketing_posts add column if not exists error text;
alter table marketing_posts add column if not exists attempts integer not null default 0;
