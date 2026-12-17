-- GRADLY fitting room. Products stay in src/data/products.ts: the site has one catalogue and this does not copy it.
-- Every table is private to its owner. Visitors get an anonymous account, so there is no sign-up form.

create table public.fitting_profiles (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  height_cm smallint check (height_cm between 120 and 220),
  weight_kg smallint check (weight_kg between 30 and 250),
  body_shape text check (char_length(body_shape) <= 24),
  skin_tone text check (char_length(skin_tone) <= 24),
  body_frame text check (char_length(body_frame) <= 24),
  preferred_styles text[] not null default '{}' check (cardinality(preferred_styles) <= 20),
  preferred_colors text[] not null default '{}' check (cardinality(preferred_colors) <= 20),
  avoided_colors text[] not null default '{}' check (cardinality(avoided_colors) <= 20),
  usual_clothes text[] not null default '{}' check (cardinality(usual_clothes) <= 20),
  fit_preference text check (char_length(fit_preference) <= 24),
  top_size text check (char_length(top_size) <= 8),
  bottom_size text check (char_length(bottom_size) <= 8),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.fitting_photos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  storage_path text not null unique,
  processing_status text not null default 'uploaded' check (processing_status in ('uploaded', 'accepted', 'rejected')),
  consent_version text not null check (char_length(consent_version) between 1 and 40),
  consent_timestamp timestamptz not null default now(),
  created_at timestamptz not null default now(),
  retention_expiry timestamptz not null default now() + interval '30 days',
  check (storage_path like user_id::text || '/photos/%' and storage_path not like '%..%')
);
create index fitting_photos_owner on public.fitting_photos (user_id, created_at desc);
create index fitting_photos_expiry on public.fitting_photos (retention_expiry);

create table public.tryon_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  source_photo_id uuid not null references public.fitting_photos (id) on delete cascade,
  garments text[] not null check (cardinality(garments) between 1 and 4),
  steps smallint not null check (steps between 1 and 5),
  step smallint not null default 0,
  provider text not null,
  provider_job_id text,
  job_status text not null default 'processing' check (job_status in ('processing', 'completed', 'failed', 'canceled')),
  error_code text,
  generated_image_path text,
  ip_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz
);
create index tryon_jobs_owner on public.tryon_jobs (user_id, created_at desc);
create index tryon_jobs_photo on public.tryon_jobs (source_photo_id);
create index tryon_jobs_recent on public.tryon_jobs (created_at desc);
-- One picture at a time per person.
create unique index tryon_jobs_one_active on public.tryon_jobs (user_id) where job_status = 'processing';

create table public.saved_outfits (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  outfit_name text not null check (char_length(outfit_name) between 1 and 60),
  outfit jsonb not null check (pg_column_size(outfit) < 4000),
  job_id uuid references public.tryon_jobs (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index saved_outfits_owner on public.saved_outfits (user_id, created_at desc);
create index saved_outfits_job on public.saved_outfits (job_id);

create function public.touch_updated_at() returns trigger language plpgsql set search_path = '' as $$ begin new.updated_at = now(); return new; end $$;
create trigger touch before update on public.fitting_profiles for each row execute function public.touch_updated_at();
create trigger touch before update on public.tryon_jobs for each row execute function public.touch_updated_at();
create trigger touch before update on public.saved_outfits for each row execute function public.touch_updated_at();

-- Access: owners only. Jobs and photo status are written by the server, never by the browser.
alter table public.fitting_profiles enable row level security;
alter table public.fitting_photos enable row level security;
alter table public.tryon_jobs enable row level security;
alter table public.saved_outfits enable row level security;
revoke all on public.fitting_profiles, public.fitting_photos, public.tryon_jobs, public.saved_outfits from anon, authenticated;
grant select, insert, update, delete on public.fitting_profiles to authenticated;
grant select on public.fitting_photos to authenticated;
grant insert (id, storage_path, consent_version) on public.fitting_photos to authenticated;
grant select (id, user_id, source_photo_id, garments, steps, step, job_status, error_code, created_at, completed_at) on public.tryon_jobs to authenticated;
grant select, insert, update, delete on public.saved_outfits to authenticated;
grant all on public.fitting_profiles, public.fitting_photos, public.tryon_jobs, public.saved_outfits to service_role;

create policy "own profile" on public.fitting_profiles for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "read own photos" on public.fitting_photos for select to authenticated using (user_id = (select auth.uid()));
create policy "add own photos" on public.fitting_photos for insert to authenticated with check (user_id = (select auth.uid()));
create policy "read own jobs" on public.tryon_jobs for select to authenticated using (user_id = (select auth.uid()));
create policy "own outfits" on public.saved_outfits for all to authenticated using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and (job_id is null or exists (select 1 from public.tryon_jobs j where j.id = job_id and j.user_id = (select auth.uid()))));

-- Starts a job if the limits allow it. All checks and the insert happen under one lock, so two fast taps cannot both pass.
create function public.claim_tryon(p_user uuid, p_photo uuid, p_garments text[], p_steps int, p_provider text, p_ip text, p_user_limit int, p_ip_limit int, p_total_limit int)
returns table (job_id uuid, refused text) language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  perform pg_advisory_xact_lock(hashtext('gradly.tryon'));
  if not exists (select 1 from public.fitting_photos f where f.id = p_photo and f.user_id = p_user and f.retention_expiry > now() and f.processing_status <> 'rejected') then
    return query select null::uuid, 'photo_missing'::text; return; end if;
  if exists (select 1 from public.tryon_jobs j where j.user_id = p_user and j.job_status = 'processing') then
    return query select null::uuid, 'busy'::text; return; end if;
  if (select count(*) from public.tryon_jobs j where j.user_id = p_user and j.job_status <> 'failed' and j.created_at > now() - interval '1 day') >= p_user_limit
    or (p_ip is not null and (select count(*) from public.tryon_jobs j where j.ip_hash = p_ip and j.created_at > now() - interval '1 day') >= p_ip_limit) then
    return query select null::uuid, 'daily_limit'::text; return; end if;
  if (select coalesce(sum(j.steps), 0) from public.tryon_jobs j where j.created_at > now() - interval '1 day') + p_steps > p_total_limit then
    return query select null::uuid, 'site_limit'::text; return; end if;
  insert into public.tryon_jobs (user_id, source_photo_id, garments, steps, provider, ip_hash) values (p_user, p_photo, p_garments, p_steps, p_provider, p_ip) returning id into v_id;
  return query select v_id, null::text;
end $$;
revoke all on function public.claim_tryon(uuid, uuid, text[], int, text, text, int, int, int) from public, anon, authenticated;
grant execute on function public.claim_tryon(uuid, uuid, text[], int, text, text, int, int, int) to service_role;

-- Private bucket. Files live under <user id>/photos and <user id>/results. The browser may only add photos and read its own files.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('fitting', 'fitting', false, 6291456, array['image/jpeg']);
create policy "fitting read own" on storage.objects for select to authenticated using (bucket_id = 'fitting' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "fitting add own photo" on storage.objects for insert to authenticated with check (bucket_id = 'fitting' and (storage.foldername(name))[1] = (select auth.uid())::text and (storage.foldername(name))[2] = 'photos');
