-- KiffTech — Lead Manager complet + Tableau de bord statistiques

-- === Extension de la table leads ===
-- Ajout des champs de tracking comportemental
alter table public.leads add column if not exists total_clicks integer default 0;
alter table public.leads add column if not exists total_page_views integer default 0;
alter table public.leads add column if not exists total_scroll_pixels integer default 0;
alter table public.leads add column if not exists cart_value_cents integer default 0;
alter table public.leads add column if not spent_micro_cents integer default 0; -- pour précision
alter table public.leads add column if not exists last_event_at timestamptz default now();

-- === Fonction mettre à jour le lead avec un événement ===
create or replace function public.lead_track_event(lead_id uuid, event_type text, event_data jsonb)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_lead public.leads%rowtype;
  v_new_clicks integer := 0;
  v_new_views integer := 0;
  v_new_scroll integer := 0;
  v_new_cart_cents integer := 0;
  v_new_spend_cents integer := 0;
begin
  select * into v_lead from public.leads where id = lead_id for update;
  if not found then
    return 'lead_not_found';
  end if;
  
  -- Mise à jour incrémentale selon le type d'événement
  case event_type
    when 'click' then
      v_new_clicks := coalesce(v_lead.total_clicks, 0) + 1;
      if exists (select 1 from jsonb_to_recordset(event_data->'payload') as t(element text)) then
        v_new_scroll := coalesce(v_lead.total_scroll_pixels, 0) + (select (elem->>'pixels')::integer from jsonb_to_recordset(event_data->'payload') as t(elem));
      end if;
    when 'page_view' then
      v_new_views := coalesce(v_lead.total_page_views, 0) + 1;
    when 'scroll' then
      if exists (select 1 from jsonb_to_recordset(event_data->'payload') as t(elem)) then
        v_new_scroll := coalesce(v_lead.total_scroll_pixels, 0) + (select (elem->>'pixels')::integer from jsonb_to_recordset(event_data->'payload') as t(elem));
      end if;
    when 'cart_add' then
      v_new_cart_cents := coalesce(v_lead.cart_value_cents, 0) + (select (elem->>'value_cents')::integer from jsonb_to_recordset(event_data->'payload') as t(elem));
      v_new_spend_cents := coalesce(v_lead.spent_micro_cents, 0) + (select (elem->>'spend_cents')::integer from jsonb_to_recordset(event_data->'payload') as t(elem));
    when 'purchase' then
      v_new_cart_cents := coalesce(v_lead.cart_value_cents, 0) + (select (elem->>'value_cents')::integer from jsonb_to_recordset(event_data->'payload') as t(elem));
      v_new_spend_cents := coalesce(v_lead.spent_micro_cents, 0) + (select (elem->>'spend_cents')::integer from jsonb_to_recordset(event_data->'payload') as t(elem));
      -- Incrémenter aussi les stats utilisateur si lead converti
      if v_lead.converted_at is not null then
        -- On incrémente les stats utilisateur via fonction dédiée
        perform 'update_user_stats', v_lead.user_id::text, (select (elem->>'value_cents')::integer from jsonb_to_recordset(event_data->'payload') as t(elem));
      end if;
  end case;
  
  update public.leads set 
    total_clicks := v_new_clicks,
    total_page_views := v_new_views,
    total_scroll_pixels := v_new_scroll,
    cart_value_cents := v_new_cart_cents,
    spent_micro_cents := v_new_spend_cents,
    last_event_at := now()
  where id = lead_id;
  
  return 'event_tracked';
end
$$;

revoke all on function lead_track_event(uuid, text, jsonb) from public, anon, authenticated;
grant execute on function lead_track_event(uuid, text, jsonb) to authenticated;

-- === Fonction obtenir le résumé lead anonyme ===
create or replace function public.get_lead_summary(lead_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_lead public.leads%rowtype;
  v_summary jsonb;
begin
  select * into v_lead from public.leads where id = lead_id;
  if not found then
    return jsonb('{error: "lead_not_found"}');
  end if;
  
  return jsonb(
    jsonb_build_object(
      'id', v_lead.id,
      'visitor_id', v_lead.visitor_id,
      'created_at', v_lead.created_at,
      'converted_at', v_lead.converted_at,
      'total_clicks', v_lead.total_clicks,
      'total_page_views', v_lead.total_page_views,
      'total_scroll_pixels', v_lead.total_scroll_pixels,
      'cart_value_cents', v_lead.cart_value_cents,
      'spent_micro_cents', v_lead.spent_micro_cents,
      'last_event_at', v_lead.last_event_at,
      'source', v_lead.source,
      'converted', v_lead.converted_at is not null,
      'name', v_lead.name,
      'email', v_lead.email
  );
end
$$;

revoke all on function get_lead_summary(uuid) from public, anon, authenticated;
grant execute on function get_lead_summary(uuid) to authenticated;

