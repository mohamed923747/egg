-- Run this SQL in your Supabase SQL Editor to create the necessary tables

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Farms Table
create table if not exists public.farms (
  id uuid default uuid_generate_v4() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  name text not null,
  capacity text,
  user_id uuid default auth.uid()
);

-- Traders Table
create table if not exists public.traders (
  id uuid default uuid_generate_v4() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  name text not null,
  phone text,
  avatar text,
  debt numeric default 0,
  "farmDebts" jsonb default '{}'::jsonb, 
  type text,
  is_verified boolean default false,
  user_id uuid default auth.uid()
);

-- Transactions Table
create table if not exists public.transactions (
  id uuid default uuid_generate_v4() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  "traderId" uuid references public.traders(id) on delete set null,
  "traderName" text,
  "traderAvatar" text,
  "farmId" uuid references public.farms(id) on delete set null,
  "farmName" text,
  type text not null, -- 'sale', 'payment', 'transfer'
  amount numeric default 0,
  "totalPrice" numeric default 0,
  "paidAmount" numeric default 0,
  date timestamp with time zone default timezone('utc'::text, now()),
  quantity numeric,
  unit text,
  status text,
  user_id uuid default auth.uid()
);

-- Enable Row Level Security (RLS)
alter table public.farms enable row level security;
alter table public.traders enable row level security;
alter table public.transactions enable row level security;

-- Policies for Farms
create policy "Users can view their own farms" on public.farms for select using (auth.uid() = user_id);
create policy "Users can insert their own farms" on public.farms for insert with check (auth.uid() = user_id);
create policy "Users can update their own farms" on public.farms for update using (auth.uid() = user_id);
create policy "Users can delete their own farms" on public.farms for delete using (auth.uid() = user_id);

-- Policies for Traders
create policy "Users can view their own traders" on public.traders for select using (auth.uid() = user_id);
create policy "Users can insert their own traders" on public.traders for insert with check (auth.uid() = user_id);
create policy "Users can update their own traders" on public.traders for update using (auth.uid() = user_id);
create policy "Users can delete their own traders" on public.traders for delete using (auth.uid() = user_id);

-- Policies for Transactions
create policy "Users can view their own transactions" on public.transactions for select using (auth.uid() = user_id);
create policy "Users can insert their own transactions" on public.transactions for insert with check (auth.uid() = user_id);
create policy "Users can update their own transactions" on public.transactions for update using (auth.uid() = user_id);
create policy "Users can delete their own transactions" on public.transactions for delete using (auth.uid() = user_id);
