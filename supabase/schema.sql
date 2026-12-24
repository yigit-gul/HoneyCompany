-- Honey Company: uitvoeren in Supabase > SQL Editor, in een EIGEN project (niet dat van BarberHB).
create table if not exists public.beheerders (user_id uuid primary key references auth.users(id) on delete cascade);

create table if not exists public.instellingen (
  id int primary key default 1 check (id = 1),
  telefoon text, whatsapp text, email text, adres text, instagram text, btw text);
insert into public.instellingen (id) values (1) on conflict do nothing;

create table if not exists public.diensten (
  id bigint generated always as identity primary key,
  naam text not null, omschrijving text, prijs text, duur text,
  volgorde int not null default 0, actief boolean not null default true);

create table if not exists public.openingsuren (
  dag int primary key check (dag between 1 and 7), -- 1 = maandag
  open_om time, sluit_om time);
insert into public.openingsuren (dag) select generate_series(1,7) on conflict do nothing;

create table if not exists public.aanvragen (
  id bigint generated always as identity primary key,
  aangemaakt timestamptz not null default now(),
  behandeld boolean not null default false,
  dienst text check (length(dienst) <= 100),
  naam text not null check (length(naam) between 1 and 120),
  bedrijf text check (length(bedrijf) <= 160),
  telefoon text not null check (length(telefoon) between 1 and 40),
  email text not null check (length(email) between 3 and 200),
  gemeente text check (length(gemeente) <= 120),
  oppervlakte text check (length(oppervlakte) <= 20),
  bericht text check (length(bericht) <= 3000));

create or replace function public.is_beheerder() returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.beheerders where user_id = (select auth.uid())) $$;

alter table public.beheerders enable row level security; -- geen policy: niemand kan zichzelf toevoegen
alter table public.instellingen enable row level security;
alter table public.diensten enable row level security;
alter table public.openingsuren enable row level security;
alter table public.aanvragen enable row level security;

revoke all on public.beheerders, public.instellingen, public.diensten, public.openingsuren, public.aanvragen from anon, authenticated;
grant select on public.instellingen, public.diensten, public.openingsuren to anon, authenticated;
grant insert, update, delete on public.diensten to authenticated;
grant update on public.instellingen, public.openingsuren to authenticated;
grant insert (dienst, naam, bedrijf, telefoon, email, gemeente, oppervlakte, bericht) on public.aanvragen to anon, authenticated;
grant select, delete on public.aanvragen to authenticated;
grant update (behandeld) on public.aanvragen to authenticated;

drop policy if exists lezen on public.instellingen;
create policy lezen on public.instellingen for select using (true);
drop policy if exists lezen on public.diensten;
create policy lezen on public.diensten for select using (actief or public.is_beheerder());
drop policy if exists lezen on public.openingsuren;
create policy lezen on public.openingsuren for select using (true);
drop policy if exists beheer on public.instellingen;
create policy beheer on public.instellingen for update to authenticated using (public.is_beheerder()) with check (public.is_beheerder());
drop policy if exists beheer on public.diensten;
create policy beheer on public.diensten for all to authenticated using (public.is_beheerder()) with check (public.is_beheerder());
drop policy if exists beheer on public.openingsuren;
create policy beheer on public.openingsuren for update to authenticated using (public.is_beheerder()) with check (public.is_beheerder());
drop policy if exists insturen on public.aanvragen;
create policy insturen on public.aanvragen for insert to anon, authenticated with check (true);
drop policy if exists beheer on public.aanvragen;
create policy beheer on public.aanvragen for all to authenticated using (public.is_beheerder()) with check (public.is_beheerder());

-- Daarna: Authentication > Users > Add user (e-mail van de klant), en dan:
-- insert into public.beheerders select id from auth.users where email = 'KLANT@VOORBEELD.BE';
