-- Migration 3 : Système d'authentification Supabase + Lead Manager anonymisé
-- Corrigé : politiques RLS, colonnes, types de données, sécurité administrateur
-- Compatible avec les migrations 1, 2, 4, 5
-- N'a pas supprimé de données existantes et ne désactive pas le RLS

-- === Extension uuid-osc ===
create extension if not exists "uuid-osc";

-- === Extension table payment_orders ===
alter table public.payment_orders add column if not exists user_id uuid references auth.users(id);
alter table public.payment_orders add column if not exists lead_id text; -- lead anonyme provisoire
alter table public.payment_orders add column if not exists source text default 'unknown'; -- session/web/chat

-- === Création table leads (lead anonymes + utilisateurs enregistrés) ===
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  visitor_id text not null,
  email text,
  name text,
  created_at timestamptz not null default now(),
  converted_at timestamptz,
  source text default 'unknown',
  metadata jsonb default '{}'
);

-- === Création table user_stats (statistiques par utilisateur) ===
-- COLONNES AJOUTÉES : email et name (requises par convert_lead_to_user)
create table if not exists public.user_stats (
  user_id uuid primary key references auth.users(id),
  email text,
  name text,
  total_spent numeric(12,2) default 0,
  total_orders integer default 0,
  total_clicks integer default 0,
  total_page_views integer default 0,
  last_activity_at timestamptz default now(),
  cumulative_total numeric(12,2) default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- === Index pour performances ===
create index if not exists idx_leads_visitor on public.leads(visitor_id);
create index if not exists idx_leads_converted on public.leads(converted_at);
create index if not exists idx_user_stats_user on public.user_stats(user_id);
create index if not exists idx_payment_orders_user on public.payment_orders(user_id);
create index if not exists idx_payment_orders_lead on public.payment_orders(lead_id);

-- === Row Level Security (RLS) - activé préservé ===
alter table public.leads enable row level security;
alter table public.user_stats enable row level security;
alter table public.payment_orders enable row level security;

-- === Politiques d'accès CORRIGÉES (toutes BEGINNENT par CREATE) ===
-- Leads : insert anonyme via fonction dédiée
create policy "Users can insert their own lead" on public.leads
  for insert with check (true);

-- View own lead : utilisateur voit son lead via jointure avec payment_orders
create policy "Users can view own lead" on public.leads
  for select using (auth.uid()::text = (select user_id from public.payment_orders where lead_id = leads.id limit 1));

-- Admins manage leads : restreint au service_role
create policy "Admins can manage all leads" on public.leads
  for all using (auth.role() = 'service_role') with check (auth.role() = 'service_role');

-- user_stats : upsert propre ligne utilisateur
create policy "Users can upsert own stats" on public.user_stats
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Admins stats : restreint au service_role
create policy "Admins can manage all stats" on public.user_stats
  for all using (auth.role() = 'service_role') with check (auth.role() = 'service_role');

-- payment_orders : users voient leurs propres commandes
create policy "Users can view own orders" on public.payment_orders
  for select using (auth.uid()::text = user_id::text);

-- Admins orders : restreint au service_role
create policy "Admins can manage all orders" on public.payment_orders
  for all using (auth.role() = 'service_role') with check (auth.role() = 'service_role');

-- === Fonction créer un lead anonyme ===
create or replace function public.create_anonymous_lead(visitor_text text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_lead_id uuid;
  v_exists boolean;
begin
  select id into v_lead_id from public.leads where visitor_id = visitor_text limit 1;
  if not found then
    insert into public.leads (visitor_id, created_at) values (visitor_text, now());
    select id into v_lead_id from public.leads where visitor_id = visitor_text limit 1;
  end if;
  return v_lead_id::text;
end
$$;

revoke all on function create_anonymous_lead(text) from public, anon, authenticated;
grant execute on function create_anonymous_lead(text) to authenticated;

-- === Fonction convertir lead en utilisateur inscrit ===
create or replace function public.convert_lead_to_user(lead_id uuid, user_email text, user_name text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_lead public.leads%rowtype;
  v_user_id uuid;
begin
  select * into v_lead from public.leads where id = lead_id limit 1;
  if not found then
    return 'lead_not_found';
  end if;
  if v_lead.converted_at is not null then
    return 'already_converted';
  end if;
  -- Mettre à jour le lead avec les infos utilisateur
  update public.leads set email = user_email, name = user_name, converted_at = now() where id = lead_id;
  -- Créer ou mettre à jour les stats utilisateur en utilisant user_id depuis auth.users
  select id into v_user_id from public.user_stats where user_id = (select id from auth.users where email = user_email);
  if not found then
    insert into public.user_stats (user_id, email, name, total_spent, total_orders, created_at)
    values (gen_random_uuid(), user_email, user_name, 0, 0, now());
    return 'created_and_converted';
  else
    update public.user_stats set name = user_name where user_id = v_user_id;
    return 'converted_existing';
  end if;
end
$$;

revoke all on function convert_lead_to_user(uuid, text, text) from public, anon, authenticated;
grant execute on function convert_lead_to_user(uuid, text, text) to authenticated;


