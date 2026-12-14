-- ============================================================================
-- KULTURMAP — Script de durcissement sécurité Supabase (À exécuter dans le
-- SQL Editor de votre projet Supabase / Lovable Cloud)
-- Corrige :
--   1. PATCH / DELETE non autorisés sur public.discovered_events
--   2. INSERT d'avis falsifiés (auteur arbitraire) sur public.event_reviews
--   3. Élévation de privilèges via user_metadata (admin/is_admin/role)
--   4. F1 : Inscription admin ouverte (à désactiver aussi côté UI / Auth)
--   5. F2 : RPC admin_set_admin / admin_list_admins vérifiés côté SQL
-- ============================================================================

-- 1. TABLE DES RÔLES SERVEUR (source unique de vérité — JAMAIS user_metadata)
create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin', 'user')) default 'user',
  granted_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

alter table public.user_roles enable row level security;

-- Aucun client (ni anon ni authenticated) ne peut écrire directement dans user_roles
drop policy if exists "user_roles_select_own" on public.user_roles;
create policy "user_roles_select_own"
  on public.user_roles
  for select
  to authenticated
  using (auth.uid() = user_id);

-- Nettoyage : bloquer explicitement INSERT/UPDATE/DELETE côté client
revoke insert, update, delete on public.user_roles from anon, authenticated;

-- 2. FONCTION HELPER SÉCURISÉE is_admin() (ne lit JAMAIS user_metadata !)
create or replace function public.is_admin(check_user_id uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = check_user_id
      and role = 'admin'
  );
$$;

revoke all on function public.is_admin(uuid) from public;
grant execute on function public.is_admin(uuid) to authenticated;

-- ============================================================================
-- 3. DURCIR public.discovered_events (empêcher PATCH / DELETE par non-admins)
-- ============================================================================
alter table public.discovered_events enable row level security;

-- Supprimer toutes les anciennes policies trop permissives (adaptez les noms si besoin)
drop policy if exists "discovered_events_select_public" on public.discovered_events;
drop policy if exists "discovered_events_insert_admin" on public.discovered_events;
drop policy if exists "discovered_events_update_admin" on public.discovered_events;
drop policy if exists "discovered_events_delete_admin" on public.discovered_events;
drop policy if exists "Allow authenticated update" on public.discovered_events;
drop policy if exists "Allow authenticated delete" on public.discovered_events;
drop policy if exists "Enable write access for authenticated users" on public.discovered_events;

-- Lecture publique uniquement pour les événements publiés (ou tout pour un admin)
create policy "discovered_events_select_public"
  on public.discovered_events
  for select
  using (status = 'published' or public.is_admin());

-- Création, modification et suppression STRICTEMENT réservées aux admins vérifiés
create policy "discovered_events_insert_admin"
  on public.discovered_events
  for insert
  to authenticated
  with check (public.is_admin());

create policy "discovered_events_update_admin"
  on public.discovered_events
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "discovered_events_delete_admin"
  on public.discovered_events
  for delete
  to authenticated
  using (public.is_admin());

-- ============================================================================
-- 4. DURCIR public.event_reviews (empêcher l'usurpation d'auteur)
-- ============================================================================
alter table public.event_reviews enable row level security;

drop policy if exists "event_reviews_select_public" on public.event_reviews;
drop policy if exists "event_reviews_insert_owner" on public.event_reviews;
drop policy if exists "event_reviews_update_owner_or_admin" on public.event_reviews;
drop policy if exists "event_reviews_delete_owner_or_admin" on public.event_reviews;

create policy "event_reviews_select_public"
  on public.event_reviews
  for select
  using (true);

-- Un utilisateur connecté ne peut poster un avis QUE sous son propre user_id
create policy "event_reviews_insert_owner"
  on public.event_reviews
  for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and rating between 1 and 5
    and char_length(trim(coalesce(comment, ''))) between 3 and 500
  );

create policy "event_reviews_delete_owner_or_admin"
  on public.event_reviews
  for delete
  to authenticated
  using (auth.uid() = user_id or public.is_admin());

-- Trigger serveur : force user_id := auth.uid() et empêche tout auteur arbitraire
-- (Remplacez la source profiles si votre table de profils porte un autre nom)
create or replace function public.enforce_review_author()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  verified_name text;
begin
  if auth.uid() is null then
    raise exception 'Authentification requise pour publier un avis.';
  end if;

  new.user_id := auth.uid();

  select coalesce(nullif(trim(full_name), ''), split_part(email, '@', 1))
    into verified_name
  from auth.users
  where id = auth.uid();

  -- Si une table profiles existe avec first_name/last_name, utilisez-la de préférence :
  -- select trim(concat(first_name, ' ', last_name)) into verified_name
  -- from public.profiles where id = auth.uid();

  new.author := coalesce(verified_name, 'Membre KulturMap');
  return new;
end;
$$;

drop trigger if exists trg_enforce_review_author on public.event_reviews;
create trigger trg_enforce_review_author
  before insert or update on public.event_reviews
  for each row
  execute function public.enforce_review_author();

-- ============================================================================
-- 5. SÉCURISER LES RPC admin_set_admin & admin_list_admins (F2)
-- ============================================================================
create or replace function public.admin_set_admin(p_email text, p_grant boolean)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  target_user_id uuid;
begin
  -- Vérification STRICTE côté SQL (jamais côté client ni via user_metadata)
  if not public.is_admin(auth.uid()) then
    raise exception 'Accès refusé : privilèges administrateur requis.'
      using errcode = '42501';
  end if;

  select id into target_user_id
  from auth.users
  where lower(email) = lower(trim(p_email))
  limit 1;

  if target_user_id is null then
    raise exception 'Utilisateur introuvable.';
  end if;

  if p_grant then
    insert into public.user_roles (user_id, role, granted_by)
    values (target_user_id, 'admin', auth.uid())
    on conflict (user_id) do update
      set role = 'admin',
          granted_by = auth.uid();
  else
    -- Empêcher un admin de se retirer lui-même par erreur
    if target_user_id = auth.uid() then
      raise exception 'Impossible de révoquer votre propre accès administrateur.';
    end if;
    delete from public.user_roles where user_id = target_user_id;
  end if;
end;
$$;

revoke all on function public.admin_set_admin(text, boolean) from public, anon;
grant execute on function public.admin_set_admin(text, boolean) to authenticated;

create or replace function public.admin_list_admins()
returns table (user_id uuid, email text, created_at timestamptz)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if not public.is_admin(auth.uid()) then
    raise exception 'Accès refusé : privilèges administrateur requis.'
      using errcode = '42501';
  end if;

  return query
  select u.id, u.email::text, r.created_at
  from public.user_roles r
  join auth.users u on u.id = r.user_id
  where r.role = 'admin'
  order by r.created_at asc;
end;
$$;

revoke all on function public.admin_list_admins() from public, anon;
grant execute on function public.admin_list_admins() to authenticated;

-- ============================================================================
-- 6. NETTOYAGE DU COMPTE DE TEST COMPROMIS & INITIALISATION DU VRAI ADMIN
-- ============================================================================
-- Retire les clés falsifiées (admin, is_admin, role) du user_metadata de tous les comptes
update auth.users
set raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) - 'admin' - 'is_admin' - 'role'
where raw_user_meta_data ?| array['admin', 'is_admin', 'role'];

-- Supprimer le compte de test non-admin signalé dans l'audit :
-- delete from auth.users where id = 'f2272dac-31fd-478c-9013-ba899bf2602c';

-- Bootstrap unique du VRAI administrateur (remplacez par VOTRE email admin) :
-- insert into public.user_roles (user_id, role)
-- select id, 'admin' from auth.users where email = 'VOTRE_EMAIL_ADMIN@DOMAINE.COM'
-- on conflict (user_id) do update set role = 'admin';
