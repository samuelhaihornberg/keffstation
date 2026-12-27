# KiffTech.store — Migrations SQL Supabase

## Ordre d'exécution manuelle dans Supabase SQL Editor

Appliquez ces 5 fichiers dans l'ordre croissant (1 → 5). Toutes les migrations utilisent `IF NOT EXISTS` ou `ADD COLUMN IF NOT EXISTS`, ce qui les rend non destructives et réexécutables.

---

### Fichier 1 : 20261115120000_kifftech_payments.sql
**Rôle :** Tables principales de paiement, factures et limitation de débit.
**Crée :**
- `public.payment_orders` — commandes PayPal (statut : created/capturing/paid/failed)
- `public.invoices` — factures/reçus liés aux commandes
- `public.rate_limits` — compteurs de débit par clé et fenêtre
- Tables RLS activées, accès `anon/auth` révoqué
- Fonctions `kt_rate_limit_hit()` et `kt_mark_paid()` (exécutables uniquement par `service_role`)

**S'inspire de :** `kifftech.store/supabase/migrations/20261115120000_kifftech_payments.sql`

---

### Fichier 2 : 20261115130000_receipts_and_purge.sql
**Rôle :** Colonnes reçus/factures et purge technique.
**Ajoute :**
- Colonne `receipt_token_hash` sur `public.invoices`
- Redéfinition `kt_mark_paid()` avec paramètre `p_receipt_hash`
- Fonction `kt_purge_technical_data()` — nettoie les vieux compteurs de débit (> 2 jours) et marque les tokens comme purgés pour les commandes payées/failed

**S'inspire de :** `kifftech.store/supabase/migrations/20261115130000_receipts_and_purge.sql`

---

### Fichier 3 : 20261116000000_kifftech_auth_leads.sql
**Rôle :** Système d'authentification + Lead Manager anonymisé.
**Crée :**
- Extension `uuid-osc`
- Colonnes `user_id`, `lead_id`, `source` sur `public.payment_orders`
- Table `public.leads` — leads anonymes + utilisateurs enregistrés (visiteur_id, email, name, converted_at, source, metadata)
- Table `public.user_stats` — statistiques utilisateur (total_spent, total_orders, cumulative_total/TOTAL, total_clicks, total_page_views, last_activity_at)
- Index sur visitor_id, converted_at, user_id, lead_id
- RLS sur leads, user_stats, payment_orders
- Politiques d'accès : utilisateurs voient leurs propres données, admins voient tout
- Fonctions `create_anonymous_lead()` et `convert_lead_to_user()`

**S'inspire de :** `kifftech.store/supabase/migrations/20261116000000_kifftech_auth_leads.sql`

---

### Fichier 4 : 20261116000001_kifftech_stats_tracking.sql
**Rôle :** Lead Manager complet + suivi comportemental.
**Ajoute sur `public.leads` :**
- Colonnes `total_clicks`, `total_page_views`, `total_scroll_pixels`, `cart_value_cents`, `spent_micro_cents`, `last_event_at`
- Fonction `lead_track_event()` — incrémente les événements (click, page_view, scroll, cart_add, purchase) avec données JSON
- Fonction `get_lead_summary()` — retourne un résumé JSON d'un lead

**S'inspire de :** `kifftech.store/supabase/migrations/20261116000001_kifftech_stats_tracking.sql`

---

### Fichier 5 : 20261116000002_kifftech_stats_enhanced.sql
**Rôle :** Statistiques utilisateur avancées + TOTAL cumulative.
**Ajoute sur `public.user_stats` :**
- Colonnes `cumulative_total` (TOTAL sur toute la vie utilisateur), `orders_today`, `last_order_at`
- Fonction `update_user_stats()` — incrémente total_spent, total_orders, cumulative_total, compte orders_today si dans les 24h
- Fonction `get_user_dashboard()` — retourne stats + lead associé en JSON
- Vue `public.admin_dashboard_overview` — vue groupée par utilisateur (total_revenue, order_count) accessible uniquement par `service_role`

**S'inspire de :** `kifftech.store/supabase/migrations/20261116000002_kifftech_stats_enhanced.sql`

---

## Instructions d'application

Dans **Supabase Dashboard → SQL Editor**, exécutez les 5 fichiers dans l'ordre :

```sql
-- Fichier 1
\i kifftech.store/supabase/migrations/20261115120000_kifftech_payments.sql

-- Fichier 2
\i kifftech.store/supabase/migrations/20261115130000_receipts_and_purge.sql

-- Fichier 3
\i kifftech.store/supabase/migrations/20261116000000_kifftech_auth_leads.sql

-- Fichier 4
\i kifftech.store/supabase/migrations/20261116000001_kifftech_stats_tracking.sql

-- Fichier 5
\i kifftech.store/supabase/migrations/20261116000002_kifftech_stats_enhanced.sql
```

**Après application :** Les Edge Functions PayPal ont besoin des secrets suivants dans *Supabase Dashboard → Edge Functions → Secrets* :
- `PAYPAL_CLIENT_ID`
- `PAYPAL_CLIENT_SECRET`
- `PAYPAL_API_BASE` (sandbox : `https://api-m.sandbox.paypal.com` / live : `https://api-m.paypal.com`)
- `PUBLIC_SITE_ORIGIN` (ex: `https://samuelhaihornberg.github.io/keffstation/kifftech.store`)

**Aucune donnée existante n'est supprimée.** Les migrations utilisent `IF NOT EXISTS` / `ADD COLUMN IF NOT EXISTS` et sont réexécutables sans effet secondaire.

**Droits serveur (service_role) requis pour :** toutes les fonctions `kt_*`, `create_anonymous_lead`, `convert_lead_to_user`, `lead_track_event`, `update_user_stats`, `get_user_dashboard`, `admin_dashboard_overview`, et les `REVOKE ALL / GRANT EXECUTE`.

**Droits utilisateur (anon/auth) :** sélection limitée sur les vues protégées RLS, exécution des fonctions `create_anonymous_lead` et `get_lead_summary`.
