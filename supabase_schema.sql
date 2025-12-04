
-- Create table for Memories
create table memories (
  id text primary key,
  summary text not null,
  tags text[] default '{}',
  date text not null, -- ISO date string
  type text not null
);

-- Create table for Rules
create table rules (
  id text primary key,
  description text not null,
  is_enabled boolean default true,
  category text not null
);

-- Create table for User Stats
create table user_stats (
  id text primary key,
  accepted integer default 0,
  skipped integer default 0,
  snoozed integer default 0,
  total_sessions integer default 0,
  current_streak integer default 0,
  momentum_score integer default 0
);

-- Enable Row Level Security (RLS)
alter table memories enable row level security;
alter table rules enable row level security;
alter table user_stats enable row level security;

-- Create policies (Allow all for now for simplicity, user can restrict later)
create policy "Allow all access to memories" on memories for all using (true) with check (true);
create policy "Allow all access to rules" on rules for all using (true) with check (true);
create policy "Allow all access to user_stats" on user_stats for all using (true) with check (true);
