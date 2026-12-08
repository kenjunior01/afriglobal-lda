-- ============================================================================
-- AFRIGLOBAL CONNECT — UPGRADE PAN-AFRICANO + LOGÍSTICA (Fase 0-b) | 08/12/2026
-- ============================================================================
-- Correção de rumo: a plataforma deixa de ter viés moçambicano e passa a ser
-- africana de ponta a ponta. O corredor 1 (MZ↔ZA) é o foco COMERCIAL — nunca
-- o limite do produto.
--
-- O que muda e porquê:
--  1. PAÍSES: de 15 piloto para os 54 países africanos, com região geográfica
--     (5 zonas), moeda e comunidades económicas regionais (REC). Registo
--     aberto a todo o continente desde o dia 1.
--  2. TIPOS DE EMPRESA: comercializadora | industria | logistica | servicos.
--     Empresas de logística (transportadores, transitários, alfandegários,
--     armazenistas, courier) ganham registo próprio e fluxo comercial dedicado.
--  3. CAMPOS DE REGISTO MELHORADOS: identificação fiscal genérica (tax_id +
--     tax_id_type por país — fim do NUIT como campo único), línguas, métodos
--     de pagamento (PAPSS/mobile money), mercados de exportação, faixa de
--     receita, utilização de instrumentos AfCFTA.
--  4. LOGÍSTICA COMO PRODUTO: perfis completos (connect_logistics_profiles),
--     pedidos de transporte (connect_logistics_requests), cotações
--     (connect_logistics_quotes) e matching dedicado
--     (connect_logistics_matches + connect_generate_logistics_matches).
--  5. MATCH SCORE v2: geografia por alcance (corredor/regional/África),
--     bónus de mercados de exportação, rota logística dedicada
--     (cobertura 50% | serviços 20% | reputação 15% | credenciais 15%).
--  6. RLS em todas as tabelas novas (mesma disciplina do núcleo).
--
-- Aplicar DEPOIS de 20261208090000_connect_core_schema.sql: supabase db push
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. PAÍSES — dos 15 piloto para os 54 países africanos
-- ----------------------------------------------------------------------------
alter table connect_countries
  add column if not exists recs text[] not null default '{}';

-- A região passa a ser geográfica (5 zonas) em vez de blocos-piloto
alter table connect_countries drop constraint if exists connect_countries_region_check;

insert into connect_countries (code, name_pt, name_en, region, currency, recs) values
  -- Norte (6)
  ('DZ','Argélia','Algeria','norte','DZD','{amu}'),
  ('EG','Egito','Egypt','norte','EGP','{comesa}'),
  ('LY','Líbia','Libya','norte','LYD','{amu,comesa}'),
  ('MA','Marrocos','Morocco','norte','MAD','{amu}'),
  ('TN','Tunísia','Tunisia','norte','TND','{amu,comesa}'),
  ('SD','Sudão','Sudan','norte','SDG','{igu,comesa}'),
  -- Oeste (16)
  ('BJ','Benim','Benin','oeste','XOF','{ecowas}'),
  ('BF','Burquina Faso','Burkina Faso','oeste','XOF','{ecowas,aes}'),
  ('CV','Cabo Verde','Cabo Verde','oeste','CVE','{ecowas}'),
  ('CI','Costa do Marfim','Côte d''Ivoire','oeste','XOF','{ecowas}'),
  ('GM','Gâmbia','The Gambia','oeste','GMD','{ecowas}'),
  ('GH','Gana','Ghana','oeste','GHS','{ecowas}'),
  ('GN','Guiné','Guinea','oeste','GNF','{ecowas}'),
  ('GW','Guiné-Bissau','Guinea-Bissau','oeste','XOF','{ecowas}'),
  ('LR','Libéria','Liberia','oeste','LRD','{ecowas}'),
  ('ML','Mali','Mali','oeste','XOF','{ecowas,aes}'),
  ('MR','Mauritânia','Mauritania','oeste','MRU','{amu}'),
  ('NE','Níger','Niger','oeste','XOF','{ecowas,aes}'),
  ('NG','Nigéria','Nigeria','oeste','NGN','{ecowas}'),
  ('SN','Senegal','Senegal','oeste','XOF','{ecowas}'),
  ('SL','Serra Leoa','Sierra Leone','oeste','SLE','{ecowas}'),
  ('TG','Togo','Togo','oeste','XOF','{ecowas}'),
  -- Este (14)
  ('BI','Burundi','Burundi','este','BIF','{eac,comesa}'),
  ('KM','Comores','Comoros','este','KMF','{comesa}'),
  ('DJ','Djibuti','Djibouti','este','DJF','{igu,comesa}'),
  ('ER','Eritreia','Eritrea','este','ERN','{igu,comesa}'),
  ('ET','Etiópia','Ethiopia','este','ETB','{igu,comesa}'),
  ('KE','Quénia','Kenya','este','KES','{eac,igu,comesa}'),
  ('MG','Madagáscar','Madagascar','este','MGA','{sadc,comesa}'),
  ('MU','Maurícias','Mauritius','este','MUR','{sadc,comesa}'),
  ('RW','Ruanda','Rwanda','este','RWF','{eac,comesa}'),
  ('SC','Seicheles','Seychelles','este','SCR','{sadc,comesa}'),
  ('SO','Somália','Somalia','este','SOS','{eac,igu,comesa}'),
  ('SS','Sudão do Sul','South Sudan','este','SSP','{eac,igu,comesa}'),
  ('TZ','Tanzânia','Tanzania','este','TZS','{eac,sadc,comesa}'),
  ('UG','Uganda','Uganda','este','UGX','{eac,igu,comesa}'),
  -- Central (8)
  ('CM','Camarões','Cameroon','central','XAF','{cemac,eccas}'),
  ('CF','República Centro-Africana','Central African Republic','central','XAF','{cemac,eccas}'),
  ('TD','Chade','Chad','central','XAF','{cemac,eccas}'),
  ('CG','Congo','Congo','central','XAF','{cemac,eccas}'),
  ('CD','R. D. Congo','DR Congo','central','CDF','{eccas,comesa,sadc}'),
  ('GA','Gabão','Gabon','central','XAF','{cemac,eccas}'),
  ('GQ','Guiné Equatorial','Equatorial Guinea','central','XAF','{cemac,eccas}'),
  ('ST','São Tomé e Príncipe','São Tomé & Príncipe','central','STN','{eccas}'),
  -- Austral (10)
  ('AO','Angola','Angola','austral','AOA','{sadc,eccas}'),
  ('BW','Botsuana','Botswana','austral','BWP','{sadc}'),
  ('LS','Lesoto','Lesotho','austral','LSL','{sadc}'),
  ('MW','Malawi','Malawi','austral','MWK','{sadc,comesa}'),
  ('MZ','Moçambique','Mozambique','austral','MZN','{sadc}'),
  ('NA','Namíbia','Namibia','austral','NAD','{sadc}'),
  ('SZ','Eswatini','Eswatini','austral','SZL','{sadc,comesa}'),
  ('ZA','África do Sul','South Africa','austral','ZAR','{sadc}'),
  ('ZM','Zâmbia','Zambia','austral','ZMW','{sadc,comesa}'),
  ('ZW','Zimbabué','Zimbabwe','austral','USD','{sadc,comesa}')
on conflict (code) do update
  set name_pt  = excluded.name_pt,
      name_en  = excluded.name_en,
      region   = excluded.region,
      currency = excluded.currency,
      recs     = excluded.recs;
-- Nota: is_pilot mantém-se intacto — MZ, ZA, KE, GH e RW continuam os
-- países-piloto da Onda 1 (foco comercial); os restantes 49 estão abertos
-- para registo desde o dia 1.

alter table connect_countries add constraint connect_countries_region_check
  check (region in ('norte','oeste','este','central','austral'));

comment on column connect_countries.recs is
  'Comunidades económicas regionais: sadc, eac, ecowas, comesa, amu, igu, cemac, eccas, aes';

-- ----------------------------------------------------------------------------
-- 2. EMPRESAS — registo pan-africano melhorado
-- ----------------------------------------------------------------------------
-- 2.a Identificação fiscal genérica (fim do NUIT como campo único).
--     Cada país usa o seu número: NUIT (MZ), CAC/TIN (NG), KRA PIN (KE),
--     TPIN (ZM/MW), NIF (AO/CV/GW/ST/GN), RCCM (CD/CG/GA/CM/GQ/CF/TD),
--     IFU (UEMOA), Registo Comercial (EG/MA/LY/TN/DZ), TIN genérico.
alter table connect_companies rename column nuit to tax_id;

alter table connect_companies
  add column if not exists tax_id_type text not null default 'outro';

update connect_companies
  set tax_id_type = 'nuit'
  where tax_id is not null and tax_id_type = 'outro';

alter table connect_companies add constraint connect_companies_tax_id_type_check
  check (tax_id_type in ('nuit','nif','cac_tin','kra_pin','tpin','rccm','ifu','tin','reg_com','outro'));

-- 2.b Tipo de empresa — define o formulário de registo e o fluxo comercial
alter table connect_companies
  add column if not exists company_type text not null default 'comercializadora';

alter table connect_companies add constraint connect_companies_type_check
  check (company_type in ('comercializadora','industria','logistica','servicos'));

-- 2.c Campos de intercâmbio pan-africano
alter table connect_companies
  add column if not exists languages           text[] not null default '{pt}',
  add column if not exists payment_methods     text[] not null default '{}',
  add column if not exists currencies_accepted text[] not null default '{}',
  add column if not exists export_markets      text[] not null default '{}',
  add column if not exists revenue_range_usd   text,
  add column if not exists afcfta_utilizador   boolean not null default false;

alter table connect_companies add constraint connect_companies_revenue_check
  check (revenue_range_usd is null or
         revenue_range_usd in ('<100k','100k_500k','500k_2m','2m_10m','10m+'));

create index if not exists connect_companies_type_idx   on connect_companies (company_type);
create index if not exists connect_companies_export_gin on connect_companies using gin (export_markets);
create index if not exists connect_companies_lang_gin   on connect_companies using gin (languages);

-- ----------------------------------------------------------------------------
-- 3. OPORTUNIDADES — alcance pan-africano e detalhes comerciais
-- ----------------------------------------------------------------------------
alter table connect_opportunities
  add column if not exists scope               text not null default 'africa',
  add column if not exists origin_country      text references connect_countries(code),
  add column if not exists destination_country text references connect_countries(code),
  add column if not exists service_category    text
    check (service_category is null or service_category in
           ('logistica','financiamento','seguros','certificacao','consultoria','outros')),
  add column if not exists photos              text[] not null default '{}';

alter table connect_opportunities add constraint connect_opportunities_scope_check
  check (scope in ('corredor','regional','africa'));

create index if not exists connect_opportunities_scope_idx on connect_opportunities (scope);
create index if not exists connect_opportunities_route_idx on connect_opportunities (origin_country, destination_country);

-- ----------------------------------------------------------------------------
-- 4. LOGÍSTICA — perfis, pedidos, cotações e matches
-- ----------------------------------------------------------------------------
-- 4.a Perfil logístico (1:1 com a empresa do tipo 'logistica')
create table if not exists connect_logistics_profiles (
  id                   uuid primary key default gen_random_uuid(),
  company_id           uuid not null unique references connect_companies(id) on delete cascade,
  transport_modes      text[] not null default '{}',   -- rodoviario|ferroviario|maritimo|aereo|multimodal
  services             text[] not null default '{}',   -- transitario|aduaneiro|armazenagem|distribuicao|courier|frio|granel|perigosas|projeto
  fleet_summary        text,                           -- frota/equipamento em texto livre
  capacity_tonnes_month numeric check (capacity_tonnes_month is null or capacity_tonnes_month >= 0),
  containers_month     integer check (containers_month is null or containers_month >= 0),
  coverage_countries   text[] not null default '{}',   -- códigos ISO-2 dos países servidos ('qualquer_africa' = continente)
  corridors_served     text[] not null default '{}',   -- ex.: 'maputo_durban','beira','nairobi_mombasa'
  ports_served         text[] not null default '{}',   -- ex.: 'Maputo','Durban','Mombasa','Lagos','Luanda'
  airports_served      text[] not null default '{}',
  border_posts         text[] not null default '{}',   -- ex.: 'Ressano Garcia','Beitbridge','Nakonde'
  customs_license      text,                           -- nº licença de transitário/alfandegário
  insurance_info       text,                           -- seguro de carga (CMR/marítima/aérea)
  certifications       text[] not null default '{}',   -- AEO, ISO 9001, TAPA, SQAS...
  price_model          text check (price_model in ('por_tonelada','por_container','por_envio','contrato','variavel')),
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

create index if not exists connect_logistics_profiles_modes_gin
  on connect_logistics_profiles using gin (transport_modes);
create index if not exists connect_logistics_profiles_services_gin
  on connect_logistics_profiles using gin (services);
create index if not exists connect_logistics_profiles_coverage_gin
  on connect_logistics_profiles using gin (coverage_countries);

-- 4.b Pedido de logística (aberto por qualquer empresa; ligável a um negócio)
create table if not exists connect_logistics_requests (
  id                   uuid primary key default gen_random_uuid(),
  requested_by_company uuid not null references connect_companies(id) on delete cascade,
  created_by           uuid not null references auth.users(id),
  deal_id              uuid references connect_deals(id) on delete set null,
  service_types        text[] not null default '{}',
  origin_country       text not null references connect_countries(code),
  destination_country  text not null references connect_countries(code),
  cargo_description    text,
  cargo_type           text check (cargo_type in ('geral','perecivel','perigoso','granel','frigo','projeto')),
  weight_kg            numeric check (weight_kg is null or weight_kg > 0),
  volume_m3            numeric check (volume_m3 is null or volume_m3 > 0),
  containers           integer,
  incoterms            text,
  ready_date           date,
  budget_usd           numeric check (budget_usd is null or budget_usd > 0),
  status               text not null default 'aberto'
    check (status in ('aberto','em_negociacao','adjudicado','fechado','cancelado')),
  chosen_provider      uuid references connect_companies(id),
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),
  check (origin_country <> destination_country)
);

create index if not exists connect_logistics_requests_status_idx on connect_logistics_requests (status);
create index if not exists connect_logistics_requests_route_idx
  on connect_logistics_requests (origin_country, destination_country);
create index if not exists connect_logistics_requests_services_gin
  on connect_logistics_requests using gin (service_types);

-- 4.c Cotações dos transportistas (preço + transit time + validade)
create table if not exists connect_logistics_quotes (
  id                  uuid primary key default gen_random_uuid(),
  request_id          uuid not null references connect_logistics_requests(id) on delete cascade,
  provider_company_id uuid not null references connect_companies(id) on delete cascade,
  price_usd           numeric not null check (price_usd > 0),
  transit_days        integer check (transit_days is null or transit_days > 0),
  valid_until         date,
  notes               text,
  status              text not null default 'proposto'
    check (status in ('proposto','aceite','recusado','expirado')),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  unique (request_id, provider_company_id)
);

create index if not exists connect_logistics_quotes_request_idx  on connect_logistics_quotes (request_id);
create index if not exists connect_logistics_quotes_provider_idx on connect_logistics_quotes (provider_company_id);

-- 4.d Matches logísticos (saída do matching dedicado, com breakdown)
create table if not exists connect_logistics_matches (
  id         uuid primary key default gen_random_uuid(),
  request_id uuid not null references connect_logistics_requests(id) on delete cascade,
  company_id uuid not null references connect_companies(id) on delete cascade,
  score      numeric(5,2) not null check (score between 0 and 100),
  breakdown  jsonb not null default '{}'::jsonb,  -- {"cobertura":..,"servicos":..,"reputacao":..,"credenciais":..}
  status     text not null default 'suggested'
    check (status in ('suggested','viewed','introduced','archived')),
  created_at timestamptz not null default now(),
  unique (request_id, company_id)
);

create index if not exists connect_logistics_matches_company_idx
  on connect_logistics_matches (company_id, status);
create index if not exists connect_logistics_matches_request_idx
  on connect_logistics_matches (request_id);

-- ----------------------------------------------------------------------------
-- 5. VERIFICAÇÃO — trilha de auditoria dos 4 níveis
-- ----------------------------------------------------------------------------
create table if not exists connect_verification_events (
  id         uuid primary key default gen_random_uuid(),
  company_id uuid not null references connect_companies(id) on delete cascade,
  level      smallint not null check (level between 1 and 4),
  method     text not null,   -- autoregisto|documentos|institucional|auditoria
  notes      text,
  created_at timestamptz not null default now()
);

create index if not exists connect_verification_events_company_idx
  on connect_verification_events (company_id, created_at);

-- ----------------------------------------------------------------------------
-- 6. MATCH SCORE v2 — transparente, pan-africano e com rota logística
-- ----------------------------------------------------------------------------
-- 6.a Detalhe do match oportunidade ↔ empresa (score + breakdown)
create or replace function connect_match_score_detail(p_company uuid, p_opportunity uuid)
returns table (score numeric, breakdown jsonb)
language plpgsql
stable
as $$
declare
  v_company  connect_companies%rowtype;
  v_opp      connect_opportunities%rowtype;
  v_prof     connect_logistics_profiles%rowtype;
  v_region_c text;
  v_region_o text;
  v_geo      numeric := 0;
  v_sector   numeric := 0;
  v_need     numeric := 0;
  v_size     numeric := 0.5;
  v_rep      numeric := 0;
  v_cred     numeric := 0;
  v_overlap  integer;
begin
  select * into v_company from connect_companies where id = p_company;
  select * into v_opp from connect_opportunities where id = p_opportunity;

  if v_company.id is null or v_opp.id is null then
    score := 0; breakdown := jsonb_build_object('motivo','nao_encontrado'); return;
  end if;

  -- nunca matching consigo própria
  if v_company.id = v_opp.company_id then
    score := 0; breakdown := jsonb_build_object('motivo','auto_match'); return;
  end if;

  select region into v_region_c from connect_countries where code = v_company.country_code;
  select region into v_region_o from connect_countries where code = v_opp.country_code;

  -- ROTA LOGÍSTICA: oportunidade de serviço com categoria logística
  -- pontua por cobertura origem→destino, não por setor/HS
  if v_opp.type = 'service' and v_opp.service_category = 'logistica' then
    select * into v_prof from connect_logistics_profiles where company_id = v_company.id;

    v_geo := 0;
    if v_prof.company_id is not null then
      if coalesce(v_opp.origin_country, v_opp.country_code) = any (v_prof.coverage_countries)
        or 'qualquer_africa' = any (v_prof.coverage_countries) then
        v_geo := v_geo + 0.5;
      end if;
      if coalesce(v_opp.destination_country, v_opp.country_code) = any (v_prof.coverage_countries)
        or 'qualquer_africa' = any (v_prof.coverage_countries) then
        v_geo := v_geo + 0.5;
      end if;
      v_geo := least(v_geo, 1.0);
    end if;

    v_sector := case when v_company.company_type = 'logistica' then 1.0 else 0.0 end;
    v_need   := case when v_prof.company_id is not null then 0.8 else 0.0 end;
    v_size   := 0.5;

    -- credenciais: licença aduaneira (0.5) + certificações (0.1 cada, máx. 0.5)
    if v_prof.company_id is not null then
      v_cred := least(1.0,
        (case when v_prof.customs_license is not null then 0.5 else 0.0 end)
        + 0.1 * coalesce(least(array_length(v_prof.certifications, 1), 5), 0));
    end if;

    v_rep := (v_company.rating_avg / 5.0) * 0.7
           + (least(v_company.deals_count, 20)::numeric / 20) * 0.3;

    score := round(100 * (v_geo * 0.50 + v_sector * 0.15 + v_need * 0.10
                          + v_rep * 0.15 + v_cred * 0.10), 2);
    breakdown := jsonb_build_object(
      'tipo', 'logistica',
      'cobertura', round(v_geo, 2),
      'tipo_empresa', round(v_sector, 2),
      'perfil', round(v_need, 2),
      'reputacao', round(v_rep, 2),
      'credenciais', round(v_cred, 2),
      'versao', 2);
    return;
  end if;

  -- FLUXO COMERCIAL: geografia por alcance da oportunidade
  v_geo := case v_opp.scope
    when 'africa' then
      case
        when v_company.country_code = v_opp.country_code then 1.0
        when v_region_c = v_region_o then 0.8
        else 0.6   -- pan-africano: cruzar o continente não é penalizado a zero
      end
    when 'regional' then
      case
        when v_company.country_code = v_opp.country_code then 1.0
        when v_region_c = v_region_o then 0.8
        else 0.3
      end
    else  -- 'corredor'
      case
        when v_company.country_code = v_opp.country_code then 1.0
        when v_region_c = v_region_o then 0.7
        else 0.4
      end
  end;

  -- empresa que já exporta para o país da oportunidade → confiança geográfica máxima
  if v_opp.country_code = any (v_company.export_markets) then
    v_geo := greatest(v_geo, 0.9);
  end if;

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

  -- Tamanho (10%): compatibilidade volume ↔ capacity (heurística)
  if v_company.capacity ? 'volume' and v_opp.volume is not null then
    v_size := least(1.0, greatest(0.2,
      0.5 + (coalesce((v_company.capacity->>'volume')::numeric, 0) / nullif(v_opp.volume, 0)) * 0.2));
  end if;

  -- Reputação (10%) + credenciais (bónus dentro da reputação quando nível 3+)
  v_rep := (v_company.rating_avg / 5.0) * 0.7
         + (least(v_company.deals_count, 20)::numeric / 20) * 0.3;

  score := round(100 * (v_geo * 0.30 + v_sector * 0.25 + v_need * 0.25
                        + v_size * 0.10 + v_rep * 0.10), 2);
  breakdown := jsonb_build_object(
    'tipo', 'comercial',
    'geo', round(v_geo, 2),
    'sector', round(v_sector, 2),
    'need', round(v_need, 2),
    'size', round(v_size, 2),
    'rep', round(v_rep, 2),
    'versao', 2);
  return;
end;
$$;

-- 6.b Score simples (compatível com o contrato v1)
create or replace function connect_match_score(p_company uuid, p_opportunity uuid)
returns numeric
language sql
stable
as $$
  select score from connect_match_score_detail(p_company, p_opportunity)
$$;

-- 6.c Gera matches comerciais de uma oportunidade (edge function com service_role)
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
  select p_opportunity, c.id, s.score, s.breakdown
  from connect_companies c
  join connect_opportunities o on o.id = p_opportunity
  cross join lateral connect_match_score_detail(c.id, p_opportunity) s
  where c.status = 'active'
    and c.verification_level >= o.min_verification
    and c.id <> o.company_id
    and s.score >= coalesce(p_min_score, 0)
  on conflict (opportunity_id, company_id) do update
    set score     = excluded.score,
        breakdown = excluded.breakdown;

  get diagnostics v_inserted = row_count;

  delete from connect_matches
  where opportunity_id = p_opportunity and score < p_min_score;

  return v_inserted;
end;
$$;

-- 6.d Detalhe do match logístico pedido ↔ transportista
--     Cobertura 50% | Serviços 20% | Reputação 15% | Credenciais 15%
create or replace function connect_match_logistics_detail(p_company uuid, p_request uuid)
returns table (score numeric, breakdown jsonb)
language plpgsql
stable
as $$
declare
  v_comp    connect_companies%rowtype;
  v_req     connect_logistics_requests%rowtype;
  v_prof    connect_logistics_profiles%rowtype;
  v_cov     numeric := 0;
  v_srv     numeric := 0;
  v_rep     numeric := 0;
  v_cred    numeric := 0;
  v_needed  integer;
  v_overlap integer;
begin
  select * into v_comp from connect_companies where id = p_company;
  select * into v_req from connect_logistics_requests where id = p_request;

  if v_comp.id is null or v_req.id is null then
    score := 0; breakdown := jsonb_build_object('motivo','nao_encontrado'); return;
  end if;

  -- nunca matching para quem pediu
  if v_comp.id = v_req.requested_by_company then
    score := 0; breakdown := jsonb_build_object('motivo','auto_match'); return;
  end if;

  select * into v_prof from connect_logistics_profiles where company_id = v_comp.id;

  -- Cobertura (50%): origem 25% + destino 25%; quem cobre 'qualquer_africa' fica em 60%
  if v_prof.company_id is not null then
    if v_req.origin_country = any (v_prof.coverage_countries)
      or 'qualquer_africa' = any (v_prof.coverage_countries) then
      v_cov := v_cov + 0.5;
    end if;
    if v_req.destination_country = any (v_prof.coverage_countries)
      or 'qualquer_africa' = any (v_prof.coverage_countries) then
      v_cov := v_cov + 0.5;
    end if;
    v_cov := least(v_cov, 1.0);
  end if;

  -- Serviços (20%): proporção dos serviços pedidos que o transportista oferece
  v_needed := coalesce(array_length(v_req.service_types, 1), 0);
  if v_prof.company_id is not null and v_needed > 0 then
    select count(*) into v_overlap
    from unnest(v_req.service_types) s
    where s = any (v_prof.services);
    v_srv := v_overlap::numeric / v_needed;
  elsif v_prof.company_id is not null then
    v_srv := 0.7;   -- pedido sem serviços especificados
  end if;

  -- Reputação (15%)
  v_rep := (v_comp.rating_avg / 5.0) * 0.7
         + (least(v_comp.deals_count, 20)::numeric / 20) * 0.3;

  -- Credenciais (15%): licença aduaneira 0.5 + certificações 0.1 cada (máx. 0.5)
  if v_prof.company_id is not null then
    v_cred := least(1.0,
      (case when v_prof.customs_license is not null then 0.5 else 0.0 end)
      + 0.1 * coalesce(least(array_length(v_prof.certifications, 1), 5), 0));
  end if;

  score := round(100 * (v_cov * 0.50 + v_srv * 0.20 + v_rep * 0.15 + v_cred * 0.15), 2);
  breakdown := jsonb_build_object(
    'cobertura', round(v_cov, 2),
    'servicos', round(v_srv, 2),
    'reputacao', round(v_rep, 2),
    'credenciais', round(v_cred, 2),
    'versao', 2);
  return;
end;
$$;

-- 6.e Gera matches logísticos de um pedido (edge function com service_role)
create or replace function connect_generate_logistics_matches(p_request uuid, p_min_score numeric default 40.0)
returns integer
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_inserted integer := 0;
begin
  insert into connect_logistics_matches (request_id, company_id, score, breakdown)
  select p_request, c.id, s.score, s.breakdown
  from connect_companies c
  join connect_logistics_profiles lp on lp.company_id = c.id
  cross join lateral connect_match_logistics_detail(c.id, p_request) s
  where c.status = 'active'
    and c.company_type = 'logistica'
    and c.id <> (select requested_by_company from connect_logistics_requests r where r.id = p_request)
    and s.score >= coalesce(p_min_score, 0)
  on conflict (request_id, company_id) do update
    set score     = excluded.score,
        breakdown = excluded.breakdown;

  get diagnostics v_inserted = row_count;
  return v_inserted;
end;
$$;

-- ----------------------------------------------------------------------------
-- 7. TRIGGERS updated_at (tabelas novas)
-- ----------------------------------------------------------------------------
drop trigger if exists connect_logistics_profiles_touch on connect_logistics_profiles;
create trigger connect_logistics_profiles_touch before update on connect_logistics_profiles
  for each row execute function connect_touch_updated_at();

drop trigger if exists connect_logistics_requests_touch on connect_logistics_requests;
create trigger connect_logistics_requests_touch before update on connect_logistics_requests
  for each row execute function connect_touch_updated_at();

drop trigger if exists connect_logistics_quotes_touch on connect_logistics_quotes;
create trigger connect_logistics_quotes_touch before update on connect_logistics_quotes
  for each row execute function connect_touch_updated_at();

-- ----------------------------------------------------------------------------
-- 8. ROW LEVEL SECURITY (tabelas novas)
-- ----------------------------------------------------------------------------
alter table connect_logistics_profiles   enable row level security;
alter table connect_logistics_requests   enable row level security;
alter table connect_logistics_quotes     enable row level security;
alter table connect_logistics_matches    enable row level security;
alter table connect_verification_events  enable row level security;

-- Perfis logísticos: diretório público; escrita só pelo dono (empresa logística)
create policy "connect_logistics_profiles_read" on connect_logistics_profiles
  for select using (true);
create policy "connect_logistics_profiles_insert" on connect_logistics_profiles
  for insert with check (
    exists (select 1 from connect_companies c
            where c.id = connect_logistics_profiles.company_id
              and c.owner_id = auth.uid()
              and c.company_type = 'logistica'));
create policy "connect_logistics_profiles_update" on connect_logistics_profiles
  for update using (
    exists (select 1 from connect_companies c
            where c.id = connect_logistics_profiles.company_id
              and c.owner_id = auth.uid()));
create policy "connect_logistics_profiles_delete" on connect_logistics_profiles
  for delete using (
    exists (select 1 from connect_companies c
            where c.id = connect_logistics_profiles.company_id
              and c.owner_id = auth.uid()));

-- Pedidos de logística: abertos para todo o continente verem (é assim que os
-- transportistas descobrem carga); dono vê sempre, mesmo fechados
create policy "connect_logistics_requests_read" on connect_logistics_requests
  for select using (
    connect_logistics_requests.status = 'aberto'
    or exists (select 1 from connect_companies c
               where c.owner_id = auth.uid()
                 and c.id in (connect_logistics_requests.requested_by_company,
                              coalesce(connect_logistics_requests.chosen_provider,
                                       connect_logistics_requests.requested_by_company)))
    or exists (select 1 from connect_logistics_quotes q
               join connect_companies c on c.id = q.provider_company_id
               where q.request_id = connect_logistics_requests.id
                 and c.owner_id = auth.uid()));
create policy "connect_logistics_requests_insert" on connect_logistics_requests
  for insert with check (
    exists (select 1 from connect_companies c
            where c.id = connect_logistics_requests.requested_by_company
              and c.owner_id = auth.uid()));
create policy "connect_logistics_requests_update" on connect_logistics_requests
  for update using (
    exists (select 1 from connect_companies c
            where c.id = connect_logistics_requests.requested_by_company
              and c.owner_id = auth.uid()));
create policy "connect_logistics_requests_delete" on connect_logistics_requests
  for delete using (
    exists (select 1 from connect_companies c
            where c.id = connect_logistics_requests.requested_by_company
              and c.owner_id = auth.uid()));

-- Cotações: visíveis ao quem pediu e a quem cotou; cotação só de empresa
-- logística com perfil completo, sobre pedido aberto/em negociação
create policy "connect_logistics_quotes_read" on connect_logistics_quotes
  for select using (
    exists (select 1 from connect_logistics_requests r
            join connect_companies c on c.id = r.requested_by_company
            where r.id = connect_logistics_quotes.request_id
              and c.owner_id = auth.uid())
    or exists (select 1 from connect_companies c
               where c.id = connect_logistics_quotes.provider_company_id
                 and c.owner_id = auth.uid()));
create policy "connect_logistics_quotes_insert" on connect_logistics_quotes
  for insert with check (
    exists (select 1 from connect_companies c
            where c.id = connect_logistics_quotes.provider_company_id
              and c.owner_id = auth.uid()
              and c.company_type = 'logistica'
              and exists (select 1 from connect_logistics_profiles lp
                          where lp.company_id = c.id))
    and exists (select 1 from connect_logistics_requests r
                where r.id = connect_logistics_quotes.request_id
                  and r.status in ('aberto','em_negociacao')));
create policy "connect_logistics_quotes_update" on connect_logistics_quotes
  for update using (
    exists (select 1 from connect_companies c
            where c.id = connect_logistics_quotes.provider_company_id
              and c.owner_id = auth.uid())
    or exists (select 1 from connect_logistics_requests r
               join connect_companies c on c.id = r.requested_by_company
               where r.id = connect_logistics_quotes.request_id
                 and c.owner_id = auth.uid()));

-- Matches logísticos: cada transportista vê os seus; quem pediu vê todos
create policy "connect_logistics_matches_read" on connect_logistics_matches
  for select using (
    exists (select 1 from connect_companies c
            where c.id = connect_logistics_matches.company_id
              and c.owner_id = auth.uid())
    or exists (select 1 from connect_logistics_requests r
               join connect_companies c on c.id = r.requested_by_company
               where r.id = connect_logistics_matches.request_id
                 and c.owner_id = auth.uid()));
create policy "connect_logistics_matches_update" on connect_logistics_matches
  for update using (
    exists (select 1 from connect_companies c
            where c.id = connect_logistics_matches.company_id
              and c.owner_id = auth.uid()));

-- Eventos de verificação: leitura pública (auditabilidade é confiança);
-- escrita só via service_role (verificação institucional/auditoria)
create policy "connect_verification_events_read" on connect_verification_events
  for select using (true);

-- ============================================================================
-- FIM — integração:
--  * Edge function nova (cron diário): chamar connect_generate_matches para
--    oportunidades 'open' e connect_generate_logistics_matches para pedidos
--    'aberto' — nunca pelo cliente.
--  * O breakdown v2 (versao:2) distingue matches comerciais de logísticos.
--  * Valores aceites nos arrays (documentação viva):
--    transport_modes: rodoviario|ferroviario|maritimo|aereo|multimodal
--    services: transitario|aduaneiro|armazenagem|distribuicao|courier|frio|granel|perigosas|projeto
--    payment_methods: papss|transferencia_bancaria|mobile_money|carta_credito_lc|escrow_plataforma|dinheiro_na_entrega|outros
--    languages: pt|en|fr|ar|sw|ha|am|af|zu
-- ============================================================================
