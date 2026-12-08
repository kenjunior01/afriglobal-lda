-- ============================================================================
-- AFRIGLOBAL CONNECT — CORE SCHEMA (Fase 0) | 08/12/2026
-- Migration aditiva e isolada (prefixo connect_*) para não tocar nas tabelas
-- do app logístico Afri Global. Reversível com DROP das tabelas connect_*.
-- Aplicar com: supabase db push (ou via Lovable/Studio).
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- Países-piloto e regiões (blocos AfCFTA usados na sequência de corredores)
-- ----------------------------------------------------------------------------
create table if not exists connect_countries (
  code         text primary key,
  name_pt      text not null,
  name_en      text not null,
  region       text not null check (region in ('sadc','eac','ecowas','norte','central')),
  currency     text not null,
  is_pilot     boolean not null default false,
  onboarded_at timestamptz
);

insert into connect_countries (code, name_pt, name_en, region, currency, is_pilot) values
  ('MZ','Moçambique','Mozambique','sadc','MZN',true),
  ('ZA','África do Sul','South Africa','sadc','ZAR',true),
  ('KE','Quénia','Kenya','eac','KES',true),
  ('GH','Gana','Ghana','ecowas','GHS',true),
  ('RW','Ruanda','Rwanda','eac','RWF',true),
  ('TZ','Tanzânia','Tanzania','eac','TZS',false),
  ('UG','Uganda','Uganda','eac','UGX',false),
  ('ZM','Zâmbia','Zambia','sadc','ZMW',false),
  ('MW','Malawi','Malawi','sadc','MWK',false),
  ('AO','Angola','Angola','sadc','AOA',false),
  ('ZW','Zimbabue','Zimbabwe','sadc','USD',false),
  ('SZ','Eswatini','Eswatini','sadc','SZL',false),
  ('NG','Nigéria','Nigeria','ecowas','NGN',false),
  ('CI','Costa do Marfim','Côte d''Ivoire','ecowas','XOF',false),
  ('BW','Botsuana','Botswana','sadc','BWP',false)
on conflict (code) do nothing;

-- ----------------------------------------------------------------------------
-- Setores (taxonomia simplificada; códigos HS 6 dígitos ficam nas entidades)
-- ----------------------------------------------------------------------------
create table if not exists connect_sectors (
  id        uuid primary key default gen_random_uuid(),
  code      text unique not null,
  label_pt  text not null,
  label_en  text not null,
  created_at timestamptz not null default now()
);

insert into connect_sectors (code, label_pt, label_en) values
  ('agro','Agro-pecuária','Agriculture & Livestock'),
  ('agro_processamento','Agro-processamento','Agro-processing'),
  ('manufatura','Manufatura','Manufacturing'),
  ('mineracao','Mineração e recursos','Mining & Resources'),
  ('energia','Energia renovável','Renewable Energy'),
  ('construcao','Construção e materiais','Construction & Materials'),
  ('textil','Têxtil e vestuário','Textiles & Apparel'),
  ('quimica','Química e plásticos','Chemicals & Plastics'),
  ('fintech','Fintech e pagamentos','Fintech & Payments'),
  ('logistica','Logística e transporte','Logistics & Transport'),
  ('servicos_prof','Serviços profissionais','Professional Services'),
  ('tecnologia','Tecnologia e software','Technology & Software'),
  ('saude','Saúde e farmacêutica','Health & Pharma'),
  ('educacao','Educação e formação','Education & Training'),
  ('turismo','Turismo e hotelaria','Tourism & Hospitality')
on conflict (code) do nothing;

-- ----------------------------------------------------------------------------
-- Empresas (perfis B2B verificados em 4 níveis)
-- ----------------------------------------------------------------------------
create table if not exists connect_companies (
  id                 uuid primary key default gen_random_uuid(),
  owner_id           uuid not null references auth.users(id) on delete cascade,
  name               text not null,
  slug               text not null unique,
  country_code       text not null references connect_countries(code),
  nuit               text,
  sector_id          uuid references connect_sectors(id),
  hs_codes           text[] not null default '{}',
  size_class         text not null default 'micro' check (size_class in ('micro','pequena','media','grande')),
  description        jsonb not null default '{}'::jsonb,          -- multilingue {"pt": "...", "en": "..."}
  website            text,
  logo_url           text,
  certifications     text[] not null default '{}',                -- ISO, HACCP, Organic, GlobalGAP...
  capacity           jsonb not null default '{}'::jsonb,          -- {"product","volume","unit","lead_time_days"}
  offers             jsonb not null default '[]'::jsonb,          -- ofertas estruturadas
  needs              jsonb not null default '[]'::jsonb,          -- necessidades estruturadas
  verification_level smallint not null default 1 check (verification_level between 1 and 4),
  verified_at        timestamptz,
  rating_avg         numeric(3,2) not null default 0 check (rating_avg between 0 and 5),
  deals_count        integer not null default 0,
  response_hours     numeric(5,1),
  status             text not null default 'active' check (status in ('active','suspended','archived')),
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create index if not exists connect_companies_country_idx on connect_companies (country_code);
create index if not exists connect_companies_sector_idx  on connect_companies (sector_id);
create index if not exists connect_companies_hs_gin      on connect_companies using gin (hs_codes);
create index if not exists connect_companies_vlevel_idx  on connect_companies (verification_level);

-- ----------------------------------------------------------------------------
-- Oportunidades (listagens tipadas do marketplace B2B)
-- ----------------------------------------------------------------------------
create table if not exists connect_opportunities (
  id                      uuid primary key default gen_random_uuid(),
  company_id              uuid not null references connect_companies(id) on delete cascade,
  created_by              uuid not null references auth.users(id),
  type                    text not null check (type in ('buy','sell','partnership','investment','service')),
  title                   text not null,
  description             text,
  country_code            text not null references connect_countries(code),
  corridor                text,                                     -- ex.: 'maputo_durban','beira','nairobi_mombasa'
  sector_id               uuid references connect_sectors(id),
  hs_codes                text[] not null default '{}',
  volume                  numeric,
  unit                    text,                                     -- ton, unidade, m3, projeto...
  target_price            numeric,
  currency                text not null default 'USD',
  incoterms               text,                                     -- FOB, CIF, EXW...
  payment_terms           text,                                     -- LC 60d, Open Account, escrow...
  certifications_required text[] not null default '{}',
  min_verification        smallint not null default 2 check (min_verification between 1 and 4),
  status                  text not null default 'open' check (status in ('open','matching','negotiating','closed','expired')),
  expires_at              timestamptz,
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);

create index if not exists connect_opportunities_status_type_idx on connect_opportunities (status, type);
create index if not exists connect_opportunities_country_idx     on connect_opportunities (country_code);
create index if not exists connect_opportunities_hs_gin          on connect_opportunities using gin (hs_codes);
create index if not exists connect_opportunities_company_idx     on connect_opportunities (company_id);

-- ----------------------------------------------------------------------------
-- Negócios fechados (documentação de GMV)
-- ----------------------------------------------------------------------------
create table if not exists connect_deals (
  id                uuid primary key default gen_random_uuid(),
  opportunity_id    uuid not null references connect_opportunities(id),
  buyer_company_id  uuid not null references connect_companies(id),
  seller_company_id uuid not null references connect_companies(id),
  value             numeric not null check (value > 0),
  currency          text not null default 'USD',
  status            text not null default 'closed' check (status in ('closed','disputed','cancelled')),
  closed_at         timestamptz not null default now(),
  created_at        timestamptz not null default now(),
  check (buyer_company_id <> seller_company_id)
);

create index if not exists connect_deals_buyer_idx  on connect_deals (buyer_company_id);
create index if not exists connect_deals_seller_idx on connect_deals (seller_company_id);

-- ----------------------------------------------------------------------------
-- Ratings bilaterais (reputação portátil — pública por design)
-- ----------------------------------------------------------------------------
create table if not exists connect_ratings (
  id               uuid primary key default gen_random_uuid(),
  deal_id          uuid not null references connect_deals(id) on delete cascade,
  rater_company_id uuid not null references connect_companies(id),
  rated_company_id uuid not null references connect_companies(id),
  score            smallint not null check (score between 1 and 5),
  tags             text[] not null default '{}',                 -- comunicacao, qualidade, prazo, pagamento
  comment          text,
  created_at       timestamptz not null default now(),
  unique (deal_id, rater_company_id)
);

create index if not exists connect_ratings_rated_idx on connect_ratings (rated_company_id);

-- ----------------------------------------------------------------------------
-- Matches (saída do Match Score v1 — transparente com breakdown)
-- ----------------------------------------------------------------------------
create table if not exists connect_matches (
  id             uuid primary key default gen_random_uuid(),
  opportunity_id uuid not null references connect_opportunities(id) on delete cascade,
  company_id     uuid not null references connect_companies(id) on delete cascade,
  score          numeric(5,2) not null check (score between 0 and 100),
  breakdown      jsonb not null default '{}'::jsonb,            -- {"geo":..,"v1":true}
  status         text not null default 'suggested' check (status in ('suggested','viewed','introduced','archived')),
  created_at     timestamptz not null default now(),
  unique (opportunity_id, company_id)
);

create index if not exists connect_matches_company_idx on connect_matches (company_id, status);

-- ----------------------------------------------------------------------------
-- Match Score v1 (função SQL transparente)
-- Geografia 30% | Setor 25% | Necessidade 25% | Tamanho 10% | Reputação 10%
-- ----------------------------------------------------------------------------
create or replace function connect_match_score(p_company uuid, p_opportunity uuid)
returns numeric
language plpgsql
stable
as $$
declare
  v_company connect_companies%rowtype;
  v_opp     connect_opportunities%rowtype;
  v_region_c text;
  v_region_o text;
  v_geo numeric := 0;
  v_sector numeric := 0;
  v_need numeric := 0;
  v_size numeric := 0.5;
  v_rep numeric := 0;
  v_overlap integer;
begin
  select * into v_company from connect_companies where id = p_company;
  select * into v_opp from connect_opportunities where id = p_opportunity;

  if not found or v_company.id is null or v_opp.id is null then
    return 0;
  end if;

  -- nunca matching consigo própria
  if v_company.id = v_opp.company_id then
    return 0;
  end if;

  select region into v_region_c from connect_countries where code = v_company.country_code;
  select region into v_region_o from connect_countries where code = v_opp.country_code;

  -- Geografia (30%): mesmo país = 1.0; mesma região = 0.7; cross-região = 0.4
  v_geo := case
    when v_company.country_code = v_opp.country_code then 1.0
    when v_region_c = v_region_o then 0.7
    else 0.4
  end;

  -- Setor (25%): mesmo setor = 1.0; interseção HS codes = 0.8; senão = 0.2
  v_sector := case
    when v_company.sector_id = v_opp.sector_id then 1.0
    else 0.2
  end;
  select count(*) into v_overlap
  from unnest(v_company.hs_codes) h
  where h = any (v_opp.hs_codes);
  if v_overlap > 0 then
    v_sector := greatest(v_sector, 0.8);
  end if;

  -- Necessidade (25%): HS codes interseção = 1.0; mesmo setor sem HS = 0.4; senão = 0
  v_need := case
    when v_overlap > 0 then 1.0
    when v_company.sector_id = v_opp.sector_id then 0.4
    else 0.0
  end;

  -- Tamanho (10%): compatibilidade volume ↔ capacity (heurística simples)
  if v_company.capacity ? 'volume' and v_opp.volume is not null then
    v_size := least(1.0, greatest(0.2, 0.5 + (coalesce((v_company.capacity->>'volume')::numeric, 0) / nullif(v_opp.volume, 0)) * 0.2));
  end if;

  -- Reputação (10%): rating médio + volume de deals histórico
  v_rep := (v_company.rating_avg / 5.0) * 0.7 + (least(v_company.deals_count, 20)::numeric / 20) * 0.3;

  return round(100 * (v_geo * 0.30 + v_sector * 0.25 + v_need * 0.25 + v_size * 0.10 + v_rep * 0.10), 2);
end;
$$;

-- Gera matches para uma oportunidade (chamável por edge function com service_role)
create or replace function connect_generate_matches(p_opportunity uuid, p_min_score numeric default 50.0)
returns integer
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_inserted integer := 0;
begin
  insert into connect_matches (opportunity_id, company_id, score, breakdown)
  select p_opportunity, c.id, connect_match_score(c.id, p_opportunity),
    jsonb_build_object(
      'geo', case when c.country_code = o.country_code then 1.0 else 0.7 end,
      'v1', true
    )
  from connect_companies c
  join connect_opportunities o on o.id = p_opportunity
  where c.status = 'active'
    and c.verification_level >= o.min_verification
    and c.id <> o.company_id
  on conflict (opportunity_id, company_id) do update
    set score = excluded.score,
        breakdown = excluded.breakdown;

  get diagnostics v_inserted = row_count;

  delete from connect_matches
  where opportunity_id = p_opportunity and score < p_min_score;

  return v_inserted;
end;
$$;

-- ----------------------------------------------------------------------------
-- Triggers updated_at
-- ----------------------------------------------------------------------------
create or replace function connect_touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists connect_companies_touch on connect_companies;
create trigger connect_companies_touch before update on connect_companies
  for each row execute function connect_touch_updated_at();

drop trigger if exists connect_opportunities_touch on connect_opportunities;
create trigger connect_opportunities_touch before update on connect_opportunities
  for each row execute function connect_touch_updated_at();

-- ----------------------------------------------------------------------------
-- Reputação agregada automática (mantém rating_avg e deals_count da empresa)
-- ----------------------------------------------------------------------------
create or replace function connect_refresh_company_reputation(p_company uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update connect_companies c
  set rating_avg  = coalesce((select round(avg(r.score)::numeric, 2)
                              from connect_ratings r
                              where r.rated_company_id = c.id), 0),
      deals_count = (select count(*) from connect_deals d
                     where d.status = 'closed'
                       and (d.buyer_company_id = c.id or d.seller_company_id = c.id))
  where c.id = p_company;
$$;

-- ----------------------------------------------------------------------------
-- Row Level Security
-- ----------------------------------------------------------------------------
alter table connect_countries     enable row level security;
alter table connect_sectors       enable row level security;
alter table connect_companies     enable row level security;
alter table connect_opportunities enable row level security;
alter table connect_deals         enable row level security;
alter table connect_ratings       enable row level security;
alter table connect_matches       enable row level security;

-- Catálogos: leitura pública, escrita só service_role (sem policy = negado)
create policy "connect_countries_read"  on connect_countries for select using (true);
create policy "connect_sectors_read"    on connect_sectors   for select using (true);

-- Empresas: perfis ativos públicos; dono escreve o seu
create policy "connect_companies_read" on connect_companies for select
  using (status = 'active' or owner_id = auth.uid());
create policy "connect_companies_insert" on connect_companies for insert
  with check (owner_id = auth.uid());
create policy "connect_companies_update" on connect_companies for update
  using (owner_id = auth.uid());
create policy "connect_companies_delete" on connect_companies for delete
  using (owner_id = auth.uid());

-- Oportunidades: abertas/matching/negociando públicas; dono da empresa escreve
create policy "connect_opportunities_read" on connect_opportunities for select
  using (status in ('open','matching','negotiating')
         or exists (select 1 from connect_companies c
                    where c.id = connect_opportunities.company_id
                      and c.owner_id = auth.uid()));
create policy "connect_opportunities_insert" on connect_opportunities for insert
  with check (created_by = auth.uid()
              and exists (select 1 from connect_companies c
                          where c.id = connect_opportunities.company_id
                            and c.owner_id = auth.uid()));
create policy "connect_opportunities_update" on connect_opportunities for update
  using (exists (select 1 from connect_companies c
                 where c.id = connect_opportunities.company_id
                   and c.owner_id = auth.uid()));

-- Negócios: só as partes (via dono da empresa)
create policy "connect_deals_read" on connect_deals for select
  using (exists (select 1 from connect_companies c
                 where c.owner_id = auth.uid()
                   and c.id in (connect_deals.buyer_company_id, connect_deals.seller_company_id)));
create policy "connect_deals_insert" on connect_deals for insert
  with check (exists (select 1 from connect_companies c
                      where c.owner_id = auth.uid()
                        and c.id in (connect_deals.buyer_company_id, connect_deals.seller_company_id)));

-- Ratings: leitura pública (reputação é pública); inserção só pelas partes do deal
create policy "connect_ratings_read" on connect_ratings for select using (true);
create policy "connect_ratings_insert" on connect_ratings for insert
  with check (exists (select 1 from connect_companies c
                      where c.owner_id = auth.uid()
                        and c.id = connect_ratings.rater_company_id)
              and exists (select 1 from connect_deals d
                          where d.id = connect_ratings.deal_id
                            and d.status = 'closed'
                            and c.id in (d.buyer_company_id, d.seller_company_id)));

-- Matches: cada empresa vê os seus
create policy "connect_matches_read" on connect_matches for select
  using (exists (select 1 from connect_companies c
                 where c.id = connect_matches.company_id
                   and c.owner_id = auth.uid()));
create policy "connect_matches_update" on connect_matches for update
  using (exists (select 1 from connect_companies c
                 where c.id = connect_matches.company_id
                   and c.owner_id = auth.uid()));

-- ============================================================================
-- FIM — nota: o cálculo em lote (connect_generate_matches) deve ser invocado
-- por edge function com service_role (cron diário) — o cliente nunca o chama
-- directamente; o RLS protege a leitura por empresa.
-- ============================================================================
