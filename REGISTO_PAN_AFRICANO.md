# REGISTO PAN-AFRICANO — Especificação dos formulários (AfriGlobal Connect)

**Versão 2 | 08/12/2026 | Para implementar na app (Lovable) conforme migration `20261208120000_pan_african_upgrade.sql`**

> Correção de rumo: a plataforma "parecia moçambicana". Este documento define o registo
> africano de ponta a ponta: aberto aos **54 países**, com **4 tipos de empresa** — incluindo
> **empresas de logística**, que passam a ter registo e fluxo comercial próprios — e campos
> de identificação fiscal **genéricos por país** (fim do NUIT como campo único).

---

## 1. Princípio de africanidade (aplicar em toda a app)

1. **Uma praça, 54 países.** O dropdown de país lista sempre os 54 países africanos, agrupados por região (Norte, Oeste, Este, Central, Austral). Nenhum ecrã assume que o utilizador é moçambicano.
2. **Corredor é foco comercial, não limite do produto.** O feed destaca o corredor activo (MZ↔ZA na Onda 1), mas o registo e a pesquisa funcionam para todo o continente desde o dia 1.
3. **Identidade fiscal por país.** A etiqueta do campo fiscal muda conforme o país escolhido (tabela §7.1). "NUIT" só aparece quando o país é Moçambique.
4. **4 línguas na rota do produto**: PT e EN (já existem), FR na Onda 2, AR na Onda 3. O campo "línguas de negócio" do perfil usa a lista do §7.3.
5. **Pagamentos africanos de primeira classe**: PAPSS, transferência bancária, mobile money (M-Pesa, Airtel Money, e-Mola, MTN MoMo, Orange Money) e carta de crédito são opções nativas do perfil, não texto livre.

**Copy oficial (usar em toda a interface):**
- Título: **"A praça de intercâmbio entre empreendedores, empresas e indústrias de toda a África"**
- Subtítulo: **"Compre, venda, encontre parceiros e logística entre 54 países africanos — verificado, com matching e pagamento em moeda local."**
- Nunca escrever "plataforma moçambicana de…". Fundada em Moçambique, construída para África.

---

## 2. Os 4 tipos de conta (novo passo do registo)

| Tipo | Quem escolhe | O que faz na plataforma |
|------|--------------|------------------------|
| **Comercializadora** | Importadores, exportadores, distribuidores, trading companies | Publica oportunidades de compra/venda, fecha negócios, compra serviços de logística |
| **Indústria** | Fabricantes, agro-processadores, mineiros, prod. de energia | Vende produção directa, mostra capacidade produtiva, exporta |
| **Logística** *(novo)* | Transportadores, transitários, agentes alfandegários, armazenistas, courier | Recebe pedidos de transporte, submete cotações, ganha reputação de serviço |
| **Serviços** | Consultores, seguros, certificação, fintechs, marketing | Oferece serviços de suporte ao comércio (categoria obrigatória) |

Regra: **uma empresa = um tipo** (no v2). Uma transportadora que também exporta deve criar a comercializadora como principal e o perfil logístico completo no módulo próprio.

---

## 3. Fluxo de registo (4 passos)

```
Passo 1 — Conta        : email/telefone + palavra-passe + escolha PT/EN/FR
Passo 2 — Empresa      : formulário universal (§4) — país PRIMEIRO, tipo de conta (§2)
Passo 3 — Módulo       : formulário extra conforme o tipo (§5 logística | §6 indústria/
                         comercializadora/serviços)
Passo 4 — Verificação  : Nível 1 no acto; convites para N2 (§8)
```

O país é o primeiro campo do Passo 2 porque **condiciona as etiquetas e validações** de todos os campos seguintes (número fiscal, moeda, região).

---

## 4. Formulário universal (todos os tipos) — melhorias aos campos existentes

| Campo | Tipo | Obrig. | Validação / exemplos | Migração |
|-------|------|--------|----------------------|----------|
| Nome da empresa | text | Sim | 2–120 caracteres | existente |
| **País** | dropdown 54 | Sim | código ISO-2, agrupado por região | `country_code` |
| **Tipo de empresa** | 4 cartões | Sim | §2; define o módulo do Passo 3 | `company_type` *(novo)* |
| **Número fiscal** | text | Não¹ | etiqueta dinâmica por país (§7.1) | `tax_id` + `tax_id_type` *(renomeado de nuit)* |
| **Setor** | dropdown 15 | Sim | setores existentes; logística assume setor `logistica` automaticamente | `sector_id` |
| **HS codes (produtos)** | multi-tag 6 dígitos | Não | pesquisa por descrição PT/EN; máx. 20 | `hs_codes` |
| **Tamanho** | micro/pequena/média/grande | Sim | por nº de funcionários (≤10 / ≤50 / ≤200 / >200) | `size_class` |
| **Faixa de receita anual (USD)** | select | Não | <100k, 100k–500k, 500k–2M, 2M–10M, 10M+ | `revenue_range_usd` *(novo)* |
| **Línguas de negócio** | multi-select | Sim (≥1) | pt, en, fr, ar, sw, ha, am, af, zu (§7.3) | `languages` *(novo)* |
| **Métodos de pagamento aceites** | multi-select | Não | papss, transferencia_bancaria, mobile_money, carta_credito_lc, escrow_plataforma, dinheiro_na_entrega, outros (§7.4) | `payment_methods` *(novo)* |
| **Moedas de trabalho** | multi-select | Não | moeda local do país + USD + ZAR + EUR sugeridas | `currencies_accepted` *(novo)* |
| **Mercados actuais** | multi-select países | Não | países para onde já exporta/importa hoje | `export_markets` *(novo)* |
| **Certificações** | multi-tag | Não | ISO 9001, HACCP, Organic, GlobalGAP, AEO… | `certifications` (existente) |
| **Descrição** | text multilingue | Sim | PT obrigatório; EN/FR opcionais (mesmo objecto multilingue actual) | `description` (existente) |
| Website | url | Não | https válido | `website` (existente) |
| Logo | imagem | Não | 512×512 recomendado | `logo_url` (existente) |
| Usa instrumentos AfCFTA? | toggle | Não | certificado de origem AfCFTA, GTI… | `afcfta_utilizador` *(novo)* |

¹ O número fiscal não é obrigatório no registo (nível 1) — **torna-se obrigatório para subir para verificação Nível 2**. Isto respeita a realidade informal africana (90% das empresas moçambicanas operam na informalidade) sem bloquear o funil.

---

## 5. Módulo LOGÍSTICA (novo — o pedido central)

Aparece **só** quando o tipo de conta é "Logística". Todos os campos alimentam a tabela `connect_logistics_profiles`:

| Campo | Tipo | Obrig. | Valores / exemplos | Coluna |
|-------|------|--------|--------------------|--------|
| **Modos de transporte** | multi-select | Sim (≥1) | rodoviario, ferroviario, maritimo, aereo, multimodal | `transport_modes` |
| **Serviços oferecidos** | multi-select | Sim (≥1) | transitario (freight forwarder), aduaneiro (desalfandegamento), armazenagem, distribuicao (último quilómetro), courier, frio (cadeia de frio), granel, perigosas (ADR), projeto (carga de projeto) | `services` |
| **Frota/equipamento** | text | Não | "12 camiões 30t, 4 reboques frigoríficos, 2 empilhadores" | `fleet_summary` |
| **Capacidade mensal (toneladas)** | number | Não | ≥ 0 | `capacity_tonnes_month` |
| **Capacidade mensal (contentores)** | number | Não | ≥ 0 | `containers_month` |
| **Países de cobertura** | multi-select 54 | Sim (≥1) | códigos ISO-2; opção "qualquer_africa" para operadores pan-africanos | `coverage_countries` |
| **Corredores servidos** | multi-tag | Não | maputo_durban, beira, nairobi_mombasa, lagos_kano… | `corridors_served` |
| **Portos servidos** | multi-tag | Não | Maputo, Durban, Mombasa, Lagos, Luanda, Dar es Salaam… | `ports_served` |
| **Aeroportos servidos** | multi-tag | Não | Mavalane, OR Tambo, JKIA… | `airports_served` |
| **Postos de fronteira** | multi-tag | Não | Ressano Garcia, Beitbridge, Nakonde… | `border_posts` |
| **Licença aduaneira** | text | Não² | nº da licença de transitário/despachante | `customs_license` |
| **Seguro de carga** | text | Não | apólice CMR/marítima/aérea + seguradora | `insurance_info` |
| **Certificações** | multi-tag | Não | AEO (Operador Económico Autorizado), ISO 9001, TAPA, SQAS | `certifications` |
| **Modelo de preço** | select | Não | por_tonelada, por_container, por_envio, contrato, variavel | `price_model` |

² A licença aduaneira não é obrigatória para registar, mas **vale 15% no match logístico e aparece como badge** no perfil — incentivo forte para preencher.

**O que a empresa logística ganha no produto (Fase 1–2):**
1. Perfil público pesquisável ("transporte rodoviário MZ→ZA + armazenagem em Maputo");
2. Recebe **pedidos de logística** das empresas comercializadoras/industriais (feed dedicado);
3. Submete **cotações** (preço USD + transit days + validade) — 1 cotação por pedido;
4. Recebe matches automáticos: **cobertura 50% | serviços 20% | reputação 15% | credenciais 15%**;
5. Ratings pós-serviço alimentam a mesma reputação portátil dos demais tipos.

---

## 6. Módulos dos restantes tipos (campos extra)

### 6.1 Indústria
| Campo | Valores | Coluna |
|-------|---------|--------|
| Capacidade produtiva | produto, volume/mês, unidade, lead time | `capacity` (jsonb, existente) |
| Normas de produção | certificações obrigatórias do setor (HACCP, ISO…) | `certifications` |
| Ofertas estruturadas | produto, HS code, volume, preço-alvo | `offers` (jsonb, existente) |

### 6.2 Comercializadora
| Campo | Valores | Coluna |
|-------|---------|--------|
| Necessidades/Ofertas estruturadas | tipo (compro/vendo), produto, HS code, volume, frequência | `needs` / `offers` (existentes) |
| Incoterms preferidos | FOB, CIF, EXW, DAP… | na oportunidade |
| Mercados-alvo | países onde procura comprar/vender | `export_markets` |

### 6.3 Serviços
| Campo | Valores | Coluna |
|-------|---------|--------|
| Categoria | logistica, financiamento, seguros, certificacao, consultoria, outros | `service_category` nas oportunidades |
| Catálogo de serviços | lista com preços de referência | `offers` |

---

## 7. Melhorias aos campos existentes (o que "aprimorar" significa na prática)

### 7.1 Número fiscal por país — etiqueta dinâmica (`tax_id` + `tax_id_type`)

| País | Etiqueta do campo | `tax_id_type` |
|------|-------------------|---------------|
| Moçambique | NUIT | `nuit` |
| Nigéria | Nº CAC + TIN | `cac_tin` |
| Quénia | KRA PIN | `kra_pin` |
| Zâmbia / Malawi | TPIN | `tpin` |
| Angola / Cabo Verde / Guiné-Bissau / S. Tomé / Guiné | NIF | `nif` |
| RDC / Congo / Gabão / Camarões / G. Equatorial / RCA / Chade | Nº RCCM + NIF | `rccm` |
| Zona UEMOA (Senegal, CIV, Mali, BF, Níger, Benim, Togo, Gâmbia*, Guiné-Bissau) | Nº IFU / NINEA | `ifu` |
| Egito / Marrocos / Líbia / Tunísia / Argélia | Registo Comercial + Cartão Fiscal / IF | `reg_com` |
| Restantes (TZ, UG, RW, ET, ZW, ZA, GH, …) | TIN nacional | `tin` |
| Não indicado | Número fiscal local | `outro` |

\* Gâmbia usa TIN — mapear para `tin`. A tabela acima é a fonte única para a **etiqueta dinâmica** e para a **validação de formato** (a validação dura por país entra na Fase 2; na Fase 1, validar só comprimento e sem espaços).

### 7.2 O que deixa de existir
- Campo fixo "NUIT" em qualquer ecrã — substituído por `tax_id` com etiqueta por país;
- Obrigatoriedade de número fiscal no registo (passa a exigência do Nível 2);
- País fixo/default Moçambique — o dropdown abre sem selecção e exige escolha.

### 7.3 Línguas de negócio (`languages`)
Valores aceites: `pt`, `en`, `fr`, `ar`, `sw` (suaíli), `ha` (hausa), `am` (amárico), `af` (africâner), `zu` (zulu). Mínimo 1. A interface oferece PT/EN/FR/AR primeiro (línguas oficiais AfCFTA na rota do produto).

### 7.4 Métodos de pagamento (`payment_methods`)
`papss` (destaque com badge "liquidação em moeda local"), `transferencia_bancaria`, `mobile_money` (nota: M-Pesa, Airtel Money, e-Mola, MTN MoMo, Orange Money), `carta_credito_lc`, `escrow_plataforma`, `dinheiro_na_entrega`, `outros`.

### 7.5 Pesquisa e filtros que se activam com os campos novos
- Por tipo de empresa (ex.: só logística com cobertura ZA+MZ);
- Por países de cobertura / mercados de exportação;
- Por língua de negócio;
- Por método de pagamento aceito (ex.: só empresas que aceitam PAPSS).

---

## 8. Verificação em 4 níveis (mantém-se, com trilha auditável)

| Nível | Nome | Requisitos | Quem aprova | Registo |
|-------|------|-----------|-------------|---------|
| **N1** | Autoregisto | email + telefone verificados | automático | `method='autoregisto'` |
| **N2** | Documentos | registo comercial + número fiscal + BI/passaporte do titular | equipa (ou OCR+revisão) | `method='documentos'` |
| **N3** | Institucional | confirmado por câmara/associação parceira (CTA, KNCCI, GEPA…) | parceiro com acessos limitados | `method='institucional'` |
| **N4** | Auditoria | verificação in-loco/terceiro (auditores locais) | auditor credenciado | `method='auditoria'` |

Cada transição cria um evento em `connect_verification_events` (público, auditável, escrita só via service_role). O perfil público mostra o histórico — confiança demonstrável, não declaração.

**Documentos típicos por país (N2):** MZ: alvará + NUIT certificado | NG: CAC certificate + TIN | KE: CR12 + PIN certificate | ZA: CIPC + SARS | EG: Commercial Register + Tax Card | GH: Registrar certificate + TIN | SN: RCCM + NINEA | AO: registo comercial + NIF. Regra universal: **documento de registo comercial + número fiscal emitido pela autoridade tributária nacional**.

---

## 9. Pedidos de logística e cotações (fluxo comercial novo)

```
1. Empresa (qualquer tipo) abre pedido: origem → destino, serviços, carga,
   peso/volume, ready date, budget opcional (ligável a um deal existente)
2. Edge function (cron) chama connect_generate_logistics_matches(request)
3. Transportistas elegíveis recebem o pedido no feed + no digest matinal
4. Transportista submete cotação: preço USD, transit days, validade (única por pedido)
5. Empresa compara cotações + score/breakdown + reputação e adjudica
6. Serviço concluído → rating bilateral → reputação
7. Meta Fase 2: ≥30% dos deals fechados com pedido de logística registado
```

RLS (resumo): pedidos abertos são públicos para descoberta de carga; cotações visíveis só a quem pediu e a quem cotou; cotação só de empresa `logistica` com perfil completo.

---

## 10. O que muda na app Lovable (checklist de implementação)

- [ ] **Tela nova** "Que tipo de empresa é?" — 4 cartões (Comercializadora, Indústria, Logística, Serviços) no Passo 2;
- [ ] **País primeiro** no formulário universal + dropdown dos 54 agrupado por região;
- [ ] **Etiqueta fiscal dinâmica** conforme §7.1 (remover "NUIT" fixo; mover obrigatoriedade para N2);
- [ ] **Formulário de logística** (§5) como passo 3 do tipo Logística — criar/editar perfil;
- [ ] Campos novos no formulário universal: línguas, métodos de pagamento, moedas, mercados actuais, faixa de receita, toggle AfCFTA;
- [ ] **Feed "Pedidos de logística"** (novo) para empresas logísticas: lista, detalhe, botão "Cotar";
- [ ] **Formulário de pedido de logística** para os restantes tipos: origem→destino (2 dropdowns), serviços, carga, budget;
- [ ] **Comparador de cotações** no detalhe do pedido (preço, transit days, score + breakdown, reputação, botão "Adjudicar");
- [ ] Filtros de pesquisa §7.5 (tipo de empresa, cobertura, língua, pagamento);
- [ ] Página pública `/company/{slug}`: badge do tipo + mapa de cobertura logística + histórico de verificação;
- [ ] **Copy pan-africana** §1 em toda a interface (fim de qualquer texto "moçambicano" no produto);
- [ ] Edge function nova `connect-logistics-cron`: diariamente, `connect_generate_matches` para oportunidades `open` + `connect_generate_logistics_matches` para pedidos `aberto` (service_role);
- [ ] Digest matinal: +1 linha "pedidos de logística no seu corredor" para logísticas.

---

## 11. Referência técnica

- **Migration**: `supabase/migrations/20261208120000_pan_african_upgrade.sql` (aplicar depois de `20261208090000_connect_core_schema.sql`);
- **Tabelas novas**: `connect_logistics_profiles`, `connect_logistics_requests`, `connect_logistics_quotes`, `connect_logistics_matches`, `connect_verification_events`;
- **Colunas novas em empresas**: `company_type`, `tax_id`+`tax_id_type`, `languages`, `payment_methods`, `currencies_accepted`, `export_markets`, `revenue_range_usd`, `afcfta_utilizador`;
- **Funções**: `connect_match_score_detail` (v2), `connect_match_logistics_detail`, `connect_generate_logistics_matches` — todas com breakdown transparente;
- **Valores aceites nos arrays**: ver comentários finais da migration (fonte viva de verdade para validação no cliente).
