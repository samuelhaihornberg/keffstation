-- KiffTech — Statistiques utilisateur avancées + TOTAL cumulative

-- === Extension de user_stats ===
alter table public.user_stats add column if not exists cumulative_total numeric(12,2) default 0;
alter table public.user_stats add column if not exists orders_today integer default 0;
alter table public.user_stats add column if not exists last_order_at timestamptz;

-- === Fonction mettre à jour les stats utilisateur ===
create or replace function public.update_user_stats(user_id uuid, amount_cents integer, event_type text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_stat public.user_stats%rowtype;
  v_new_cumulative numeric(12,2) := 0;
  v_new_orders_today integer := 0;
  v_today_threshold timestamptz := now() - interval '24 hours';
begin
  -- Essayer de récupérer ou créer les stats
  select * into v_stat from public.user_stats where user_id = user_id;
  
  if not found then
    -- Créer nouvelle entrée
    insert into public.user_stats (user_id, cumulative_total, orders_today, last_order_at, created_at, updated_at)
    values (user_id, amount_cents/100.0, 1, now(), now(), now());
    return 'stats_created';
  end if;
  
  -- Mise à jour incrémentale
  v_stat.total_spent := v_stat.total_spent + (amount_cents/100.0);
  v_stat.total_orders := v_stat.total_orders + 1;
  v_stat.last_activity_at := now();
  
  -- TOTAL cumulative : on additionne toujours
  v_stat.cumulative_total := v_stat.cumulative_total + (amount_cents/100.0);
  
  -- Compteur orders_today si dans les 24h
  if v_stat.last_order_at >= v_today_threshold then
    v_stat.orders_today := v_stat.orders_today + 1;
  end if;
  v_stat.last_order_at := now();
  
  update public.user_stats set 
    total_spent := v_stat.total_spent,
    total_orders := v_stat.total_orders,
    cumulative_total := v_stat.cumulative_total,
    orders_today := v_stat.orders_today,
    last_order_at := v_stat.last_order_at,
    updated_at := now()
  where user_id = user_id;
  
  return 'stats_updated';
end
$$;

revoke all on function update_user_stats(uid, integer, text) from public, anon, authenticated;
grant execute on function update_user_stats(uuid, integer, text) to authenticated;

-- === Fonction obtenir le tableau de bord utilisateur ===
create or replace function public.get_user_dashboard(user_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_stat public.user_stats%rowtype;
  v_lead public.leads%rowtype;
  v_result jsonb;
begin
  -- Récupérer les stats
  select * into v_stat from public.user_stats where user_id = user_id;
  
  -- Récupérer le lead associé s'il existe
  select * into v_lead from public.leads where user_id = user_id limit 1;
  
  return jsonb(
    jsonb_build_object(
      'user_stats', jsonb_build_object(
        'total_spent', v_stat.total_spent,
        'total_orders', v_stat.total_orders,
        'cumulative_total', v_stat.cumulative_total,
        'orders_today', v_stat.orders_today,
        'last_activity_at', v_stat.last_activity_at,
        'last_order_at', v_stat.last_order_at
      ),
      'lead', v_lead ? jsonb_build_object(
        'id', v_lead.id,
        'visitor_id', v_lead.visitor_id,
        'converted', v_lead.converted_at is not null,
        'converted_at', v_lead.converted_at,
        'name', v_lead.name,
        'email', v_lead.email,
        'total_clicks', v_lead.total_clicks,
        'total_page_views', v_lead.total_page_views
      ) : jsonb('{}'),
      'timestamp', now()
  );
end
$$;

revoke all on function get_user_dashboard(uuid) from public, anon, authenticated;
grant execute on function get_user_dashboard(uuid) to authenticated;

-- === Vue pour le tableau administrateur ===
create or replace view public.admin_dashboard_overview as
select 
  u.id as user_id,
  u.email,
  u.name,
  s.total_spent,
  s.cumulative_total,
  s.total_orders,
  s.orders_today,
  s.last_activity_at,
  l.visitor_id,
  l.converted_at,
  l.name as lead_name,
  l.email as lead_email,
  count(p.id) as order_count,
  sum(p.total) as total_revenue
from auth.users u
left join public.user_stats s on u.id = s.user_id
left join public.leads l on u.id = s.user_id
left join public.payment_orders p on p.user_id = u.id and p.status = 'paid'
group by u.id, u.email, u.name, s.total_spent, s.cumulative_total, s.total_orders, s.orders_today, s.last_activity_at, l.visitor_id, l.converted_at, l.name, l.email
order by s.cumulative_total desc NULLS last;
grant select on public.admin_dashboard_overview to service_role;

