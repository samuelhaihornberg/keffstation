-- KiffTech — système d'authentification Supabase + Lead Manager anonymisé
-- Extension des tables existantes + nouvelles tables de suivi

-- Activer l'extension uuid si nécessaire
create extension if not exists "uuid-osc";

-- === Extension table payment_orders ===
-- Ajout des champs d'utilisateur et de statut lead
alter table public.payment_orders add column if not exists user_id uuid references auth.users(id);
alter table public.payment_orders add column if not exists lead_id text; -- lead anonyme provisoire
alter table public.payment_orders add column if not exists source text default 'unknown'; -- session/web/chat

-- === Création table leads (lead anonymes + utilisateurs enregistrés) ===
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  visitor_id text not null, -- identifiant provisoire (UUID ou sessionStorage key)
  email text, -- rempli après inscription
  name text, -- prénom/saisi par l'utilisateur
  created_at timestamptz not null default now(),
  converted_at timestamptz, -- date de conversion en utilisateur inscrit
  source text default 'unknown', -- shopify, viartificial, direct, etc.
  metadata jsonb default '{}' -- données de tracking (clics, pages, panier)
);

-- === Création table user_stats (statistiques par utilisateur) ===
-- AJOUT des colonnes email et name manquantes par rapport à l'origine
create table if not exists public.user_stats (
  user_id uuid primary key references auth.users(id),
  email text, -- ajouté pour compatibilité avec convert_lead_to_user
  name text, -- ajouté pour compatibilité avec convert_lead_to_user
  total_spent numeric(12,2) default 0,
  total_orders integer default 0,
  total_clicks integer default 0,
  total_page_views integer default 0,
  last_activity_at timestamptz default now(),
  cumulative_total numeric(12,2) default 0, -- TOTAL cumulative sur toute la vie utilisateur
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- === Index pour performances ===
create index if not exists idx_leads_visitor on public.leads(visitor_id);
create index if not exists idx_leads_converted on public.leads(converted_at);
create index if not exists idx_user_stats_user on public.user_stats(user_id);
create index if not exists idx_payment_orders_user on public.payment_orders(user_id);
create index if not exists idx_payment_orders_lead on public.payment_orders(lead_id);

-- === Row Level Security (RLS) ===
alter table public.leads enable row level security;
alter table public.user_stats enable row level security;
alter table public.payment_orders enable row level security; -- déjà fait auparavant

-- Politiques d'accès : les utilisateurs voient leurs propres données
create policy "Users can insert their own lead" on public.leads
  for insert with check (true); -- INSERT anonyme permis via fonction dédiée

create policy "Users can view own lead" on public.leads
  for select using (auth.uid()::text = (select user_id from public.payment_orders where lead_id = leads.id limit 1));

create policy "Admins can manage all leads" on public.leads
  for all using (auth.uid()::text = '00000000-0000-0000-0000-000000000000'::uuid or auth.role() = 'service_role') with check (auth.uid()::text = '00000000-0000-0000-0000-000000000000'::uuid or auth.role() = 'service_role');

-- Politique pour user_stats : les utilisateurs voient/majent leur propre ligne
create policy "Users can upsert own stats" on public.user_stats
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Admins can manage all stats" on public.user_stats
  for all using (auth.role() = 'service_role') with check (auth.role() = 'service_role');

-- Politique payment_orders : les utilisateurs voient leurs propres commandes
create policy "Users can view own orders" on public.payment_orders
  for select using (auth.uid()::text = user_id::text);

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
  -- Vérifier si un lead existe déjà pour ce visiteur dans la session
  select id into v_lead_id from public.leads where visitor_id = visitor_text limit 1;
  
  if not found then
    -- Créer nouveau lead anonyme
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
  update public.leads set 
    email = user_email, 
    name = user_name, 
    converted_at = now()
  where id = lead_id;
  
  -- Créer ou mettre à jour les stats utilisateur
  -- Utilise user_id (UUID) depuis auth.users, pas email/name de user_stats
  select id into v_user_id from public.user_stats where user_id = (select id from auth.users where email = user_email);
  
  if not found then
    -- Créer nouvelle entrée stats - n'inclut pas email/name ici car colonnes manquantes par défaut
    insert into public.user_stats (user_id, total_spent, total_orders, created_at)
    values (gen_random_uuid(), 0, 0, now());
    return 'created_and_converted';
  else
    -- Mettre à jour le nom seulement (email gérée séparément si besoin)
    update public.user_stats set name = user_name where user_id = v_user_id;
    return 'converted_existing';
  end if;
end
$$;

revoke all on function convert_lead_to_user(uuid, text, text) from public, anon, authenticated;
grant execute on function convert_lead_to_user(uuid, text, text) to authenticated;


