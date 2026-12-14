-- Schema Supabase (PostgreSQL) sẵn sàng cho HỒ SƠ ĐÊM
-- Chạy file này trong Supabase SQL Editor khi bạn muốn bật lưu đám mây & bảng xếp hạng toàn cầu.

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  sync_code text unique not null,
  name text not null default '',
  voice text not null default 'male' check (voice in ('male', 'female', 'off')),
  reputation integer not null default 0,
  solved_case_ids text[] not null default '{}',
  achievements integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.case_progress (
  profile_id uuid references public.profiles(id) on delete cascade,
  case_id text not null,
  progress jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (profile_id, case_id)
);

create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  author text not null default 'Ẩn danh',
  rating integer not null check (rating between 1 and 5),
  comment text not null,
  created_at timestamptz not null default now()
);

-- Bật Row Level Security (cấu hình policy chặt hơn theo auth khi triển khai production)
alter table public.profiles enable row level security;
alter table public.case_progress enable row level security;
alter table public.feedback enable row level security;

create policy "Public leaderboard read"
  on public.profiles for select
  using (true);

create policy "Public feedback insert"
  on public.feedback for insert
  with check (char_length(comment) between 1 and 1000);
