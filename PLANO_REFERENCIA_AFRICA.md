# AFRIGLOBAL CONNECT — PLANO PARA SER A REFERÊNCIA DE INTERCÂMBIO EM ÁFRICA

**Análise estratégica interna | 08 de Dezembro de 2026**
**Repositório:** github.com/kenjunior01/afriglobal-lda | **App actual:** afriglobal-lda.lovable.app

---

## 1. RESUMO EXECUTIVO

A tese do AfriGlobal Connect é correcta e o momento é único: o comércio intra-africano atingiu **US$213,8 mil milhões em 2025** (+5,5% face a 2024), mas continua a representar apenas **~14,6% do comércio total do continente** — contra 30%+ na Europa e Ásia. A AfCFTA liberalizou 90% das linhas tarifárias em 54 países, e a Feira Intra-Africana (IATF2025, Argel) fechou **US$48,3 mil milhões em negócios assinados** — prova de que a demanda existe e não tem uma infraestrutura diária para fluir.

**O problema da ideia actual não é a visão — é a sequência.** O estudo existente (ESTUDO_AFRIGLOBAL_CONNECT.md) manda construir 28 itens técnicos em 8 semanas e lançar 5 países em paralelo. Isso é um plano de equipa de 15+ pessoas. Este plano substitui isso por uma sequência realista de **corredores**, com **compradores âncora antes de vendedores**, **confiança como produto**, e **pagamentos via PAPSS** (a infraestrutura pan-africana que já existe e que o estudo ignora).

**Três decisões que mudam tudo:**

1. **Começar por UM corredor, não cinco países** — Moçambique ↔ África do Sul (N4/Maputo-Durban), onde a Afri Global lda já opera, tem credibilidade e corredores logísticos reais. SADC primeiro, depois EAC (Quénia/Ruanda), depois ECOWAS (Gana/Nigéria).
2. **Compradores âncora antes de massa** — 20 grandes importadores/distribuidores por corredor, capturados via câmaras de comércio e bancos parceiros, com onboarding assistido. Sem lado de procura, o feed de oportunidades fica vazio e a plataforma morre no primeiro mês.
3. **PAPSS como espinha dorsal de pagamentos** — o sistema pan-africano de pagamentos (18+ países, 150+ bancos comerciais em moedas locais) resolve a maior barreira transacional sem construir nada de financeiro. Integrar antes de Flutterwave/Chipper.

**Meta a 24 meses:** 10.000+ empresas verificadas em 3 blocos regionais (SADC, EAC, ECOWAS), 500+ negócios fechados documentados, ARR US$500k–1M, e o título de facto de "onde África faz negócios" nos 3 corredores prioritários.

---

## 2. DIAGNÓSTICO DA IDEIA ACTUAL

### 2.1 O que já está certo (não mexer)

- **Base técnica real e reutilizável**: Supabase com auth multi-provedor, verificação BI/NUIT/selfie, chat atómico com RLS, 20+ edge functions, IA (Nemotron + Groq), WhatsApp Business, PWA offline-first, PDF transacional. Isto é 60-70% da infraestrutura que um marketplace B2B precisa — o custo marginal do Connect é genuinamente baixo.
- **Posicionamento B2B transacional** (não rede social): correcto. LinkedIn não fecha negócios; Alibaba não conhece NUIT, corredor de Beira ou licença de exportação moçambicana.
- **Moçambique como laboratório**: empresa real, com operação logística viva, contactos em câmaras (CTA) e bancos. A informalidade moçambicana (90% das empresas operam na informalidade, 38% do PIB — UNU-WIDER) significa que a formalização via plataforma é um produto em si — e um argumento de impacto para DFIs.
- **Modelo de receita B2B recorrente + taxa de transação**: alinhado com plataformas de referência globais.

### 2.2 As sete falhas críticas do plano actual

| # | Falha | Porquê é fatal | Correcção neste plano |
|---|-------|----------------|----------------------|
| 1 | **Cold start subestimado** | O feed vazio é a morte do marketplace. O estudo assume 1.300 empresas no Q1 sem identificar quem paga a conta dos primeiros 500. | Compradores âncora primeiro (§5.2), onboarding assistido pago, câmaras como canais com skin-in-the-game |
| 2 | **5 países em paralelo** | Equipa pequena espalhada em 5 países = 5 feeds vazios. Foco geo é a única forma de densidade. | Sequência de corredores em ondas trimestrais (§5.1) |
| 3 | **Pagamentos ignoram PAPSS** | Flutterwave/Chipper são wallets-PSP; o comércio intra-africano B2B precisa de liquidação bancária em moeda local (LC, transferência). PAPSS existe exactamente para isso. | PAPSS como primeiro trilho de pagamento (§6.4) |
| 4 | **Confiança tratada como feature, não como produto** | Verificação BI/NUIT é a entrada; sem reputação portátil, disputas e seguro de crédito, o match não converte em negócio. | Confiança como pilar product-mesmo (§6.3) |
| 5 | **Pricing em USD antes de validação** | $29/mês em MZN/KES é caro para PME pequena; bloqueia a base que gera dados. | Teste A/B de preço em moeda local; free prolongado até densidade; receita inicial vem de serviços assistidos (§7) |
| 6 | **Dependência total do Lovable** | Todo o código vital nasce num vendor com sync unidirecional. Risco de continuidade de negócio. | CI no GitHub, paths de export, schema versionado em migrations (§10.4) |
| 7 | **Segurança do repo** | O ficheiro `.env` estava commitado num repositório público — chaves de Supabase/IA expostas. | Remoção imediata + rotação de chaves (§10.5) — executada neste commit |

### 2.3 O asset escondido: operação viva

O roadmap actual mostra um sistema que já faz: encomendas numeradas, conversas atómicas entre shopper/vendedor/cliente, avisos automáticos, blog com fontes reais, cotações WhatsApp. Isto é **tração qualitativa que nenhum concorrente africano B2B tem em Moçambique**. O plano usa a operação Afri Global como primeira cadeia de abastecimento da plataforma: os fornecedores e clientes reais do negócio logístico tornam-se os primeiros perfis verificados do Connect.

---

## 3. BENCHMARK COMPETITIVO — QUEM JÁ TENTA E ONDE FICA O VAZIO

### 3.1 Mapa real dos jogadores (dados verificados, dez. 2026)

| Jogador | Modelo | Sinais de mercado | Gap para o intercâmbio África↔África |
|---------|--------|-------------------|--------------------------------------|
| **Alibaba.com** | Marketplace B2B global | Padrão global de descoberta | China-cêntrico; sem verificação de NUIT/BI/licenças africanas; pagamentos globais, não moeda local; sem compliance por corredor |
| **LinkedIn** | Rede profissional | Identidade e alcance | Não transacional; sem perfis de capacidade (toneladas/mês, certificações); sem match oferta-procura |
| **Wasoko + MaxAB** (merger 2024) | Distribuição FMCG B2B, asset-heavy | Maior player B2B africano ($141,5M levantados); **em 2025 fez wind-down dos marketplaces e pivô para fintech** | Prova que distribuição com armazéns pesados quebra; não é matchmaking export/import; FMCG doméstico |
| **TradeDepot** (Nigéria) | Distribuição B2B FMCG | $120M levantados | Foco retalho interno nigeriano; modelo capital-intensivo |
| **OmniRetail** (Nigéria) | B2B commerce + fintech | Emergiu como operador **rentável** | Retalho informal nigeriano; não transfronteiriço |
| **Jumia** | E-commerce B2C | Escala consumidor | Não é B2B; não resolve confiança empresarial |
| **PAPSS** | Infraestrutura de pagamentos | 18+ países, 150+ bancos, 14 switches (2025); expansão rápida | **Não é concorrente — é o trilho**. Sem marketplace, descoberta ou confiança |
| **IATF / Afreximbank** | Feira bienal (Argel 2025) | **US$48,3bn assinados em 7 dias**, 2.000+ expositores, 35.000 participantes | Termina; não acompanha o deal depois. **É parceiro e canal nº1** |
| **AfCFTA GTI** (governos) | Iniciativa regulatória | De 8 países (2022) para **38 países** comercializando sob AfCFTA (2024) | Burocrático, sem produto comercial — porta de entrada institucional |
| **TradeKey / diretórios globais** | Listagem/diretórios | Leads baratas | Verificação fraca, zero serviços de confiança, nenhum foco africano |

### 3.2 A lição do mercado (Wasoko/TradeDepot/OmniRetail)

A vaga de capital ($260M+ entre os três) foi para **logística de inventário para retalho informal** — comprar armazéns, camiões e stock. Resultado: quebras, fusões de desespero (Wasoko-MaxAB) e wind-downs em 2025. A lição para o AfriGlobal Connect é brutal e favorável:

> **Não construir armazéns. Construir software de confiança + rede.** O valor está na densidade de contrapartes verificadas, nos dados de transação e nos serviços agregados de parceiros (logística, pagamentos, seguros) — todos de custo variável zero até gerar volume.

### 3.3 O espaço livre — onde ninguém está

Ninguém combina hoje, num só produto diário:

1. **Identidade empresarial africana verificada** (NUIT, BI, selfie, licenças) — o app actual já tem;
2. **Match oferta↔procura com IA** entre países africanos;
3. **Negociação fechada na plataforma** (chat + proposta PDF + NDA + rating bilateral);
4. **Pagamento em moeda local via PAPSS**;
5. **Compliance por corredor** (checklists AfCFTA, certificados de origem, fitossanitários).

O posicionamento de saída, em uma frase: **"A feira intra-africana que nunca fecha — 365 dias, no telemóvel, em moeda local."**

---

## 4. DEFINIR "SER REFERÊNCIA" — 5 PILARES MENSURÁVEIS

"Referência em África para intercâmbio entre empreendedores, empresas e indústrias" só existe se for medida. Cinco pilares, cada um com métrica-alvo:

| Pilar | Definição operacional | Métrica-alvo 24 meses |
|-------|----------------------|----------------------|
| **1. Densidade verificada** | nº de empresas com verificação Nível 3+ por corredor | 10.000+ empresas; 40%+ Nível 3+ |
| **2. Confiança comprovada** | reputação portátil, disputas resolvidas, taxa de fraude | <2% fraude; 90% dos deals com rating duplo |
| **3. Dados de transação próprios** | volume documentado de negócios na plataforma | US$50M+ GMV documentado (antes de escrow: deals declarados) |
| **4. Integração institucional** | MoUs activos (câmaras, bancos, PAPSS, IATF/Afreximbank) | 15+ instituições com fluxo activo de empresas |
| **5. Marca e hábito** | digest aberto, retornos semanais, share of voice | 40%+ de abertura do digest; 50%+ retorno semanal |

**Regra de ouro:** só se divulgam os números dos pilares que estão verificados internamente. A credibilidade da "referência" constrói-se com dados honestos, não com projeções.

---

## 5. GO-TO-MARKET — CORREDORES, ÂNCORAS E PARCERIAS

### 5.1 Sequência de corredores (não "países")

**Onda 1 (Meses 1–6): Corredor SADC-Sul — Moçambique ↔ África do Sul (± Eswatini, Zimbabue)**
- Produtos: agro-processamento (caju, castanha, fruta), manufatura ligeira, materiais construção, serviços logísticos.
- Porquê: base operacional da Afri Global, corredores Maputo-Durban/Beira reais, idioma e diáspora de negócios, fronteira Ressano Garcia com volume informal+formal já existente.
- Alvo: 500 empresas verificadas (300 MZ + 200 ZA), 20 compradores âncora, 50 negócios fechados documentados.

**Onda 2 (Meses 7–12): EAC — Quénia ↔ Ruanda/Tanzânia/Uganda**
- Produtos: fintech/serviços, agro, manufatura. PAPSS maduro na região (Quénia entre os pioneiros).
- Parceiros-chave: KNCCI, Equity Bank, hubs (Nairobi). Alvo: +1.500 empresas, 30 âncoras.

**Onda 3 (Meses 13–24): ECOWAS — Gana ↔ Nigéria ↔ Costa do Marfim + volta a SADC (Zâmbia, Malawi, Angola)**
- Produtos: cacau/óleo palma, têxtil, serviços profissionais.
- Parceiros: GEPA, GCB, equivalentes KNCCI. Alvo total 24 meses: **10.000+ empresas em 10–12 países**.

Cada onda só abre quando a anterior atinge os gates do §9. **Densidade > amplitude, sempre.**

### 5.2 Compradores âncora — a máquina de arranque

Os primeiros 20 compradores âncora por corredor são capturados à mão, com pacote pago (ver §7) e SLA de plataforma:

- **Perfil-alvo**: grandes importadores/distribuidores (lista top importadores por HS code — dado público em câmaras e alfândegas), operadores logísticos multi-corredor, e instituições financeiras que procuram pipeline de SMEs.
- **Canais, por ordem de conversão**:
  1. **Câmaras de comércio e confederações** (CTA em Moçambique, KNCCI, GEPA, SACCI): MoU "canal oficial de internacionalização" — a câmara entrega 20–50 empresas/mês em sessões de onboarding; a plataforma dá-lhes diretório próprio + estatísticas do membro.
  2. **Bancos com livro de trade finance** (Standard Bank, BCI, Equity): co-branding "powered by [banco]" + acesso ao pipeline de clientes exportadores do banco; o banco ganha originação de crédito.
  3. **Eventos**: IATF (a feira que fez $48,3bn — levar stand/parceria e "digitalizar os contactos da feira" é o pitch perfeito), feiras setoriais, missões comerciais das câmaras.
  4. **Incubadoras e hubs** (por país, 10–20 startups/sessão) — lado oferta de serviços e novas empresas.
- **Promessa ao âncora**: 20 fornecedores pré-verificados compatíveis nos primeiros 30 dias, gestão de conta dedicada, primeiro deal acompanhado.

### 5.3 Empreendedores e novas empresas — o lado formação

O "Programa Primeiro Negócio África" do estudo mantém-se, mas entra **depois** do motor transacional funcionar, porque a sua função estratégica é **fluxo de ofertas barato e histórico de impacto** (formalização → métricas para DFIs). Sequência: perfil guiado → verificação → listagem → match com âncora → primeira venda → rating → acesso a crédito de parceiro bancário. Cada empresa formada que fecha 1 negócio vale mais que 50 perfis frios.

---

## 5-A. IDENTIDADE PAN-AFRICANA E LOGÍSTICA — DECISÃO DE 08/12/2026

> Correção de rumo: a plataforma "parecia moçambicana". A partir deste ponto o produto é africano de ponta a ponta. Moçambique é a casa do fundador e o corredor 1 é o foco comercial — nunca a identidade do produto.

### 5-A.1 O que muda na identidade

- **Copy oficial**: "A praça de intercâmbio entre empreendedores, empresas e indústrias de toda a África". Nunca "plataforma moçambicana de…". Fundada em Moçambique, construída para África.
- **Registo aberto aos 54 países** desde o dia 1 — base `connect_countries` completa com região geográfica (5 zonas), moeda e comunidade económica regional (REC) por país. O corredor 1 (MZ↔ZA) recebe marketing e parcerias; o produto recebe todos.
- **Identificação fiscal genérica**: cada país usa o seu número (NUIT-MZ, CAC/TIN-NG, KRA PIN-KE, TPIN-ZM, NIF-AO, RCCM-CD, IFU-UEMOA, Registo Comercial-EG/MA). O NUIT deixa de ser campo único e obrigatório no registo (passa a exigência do Nível 2) — respeita a realidade informal sem bloquear o funil.
- **4 línguas na rota do produto**: PT e EN já existem; FR entra na Onda 2, AR na Onda 3. PAPSS e mobile money (M-Pesa, Airtel, e-Mola, MTN MoMo, Orange Money) são métodos de pagamento de primeira classe no perfil, não extras.
- **Moeda de referência USD** (comparabilidade entre países) com display em moeda local.

### 5-A.2 Logística como pilar (não como sector)

Uma praça de intercâmbio sem logística é um catálogo; com logística, é transação completa:

- **Quem entra**: transportadores rodoviários, transitários/freight forwarders, agentes alfandegários, armazenistas, operadores ferroviários/marítimos/aéreos, courier, cadeia de frio, carga perigosa e de projeto.
- **Como entra**: registo dedicado (frota, modos de transporte, países/portos/fronteiras servidos, licença aduaneira, capacidade mensal) → perfis públicos pesquisáveis.
- **Fluxo comercial**: qualquer empresa abre um **pedido de logística** (ligado ou não a um negócio) → transportistas elegíveis recebem o pedido e submetem **cotações** (preço, transit time, validade) → adjudicação na plataforma alimenta GMV de serviços e reputação.
- **Match logístico** (função SQL transparente): cobertura origem+destino 50%, serviços necessários 20%, reputação 15%, credenciais (licença aduaneira, AEO/ISO) 15%.
- **Meta mensurável**: Fase 2 → ≥100 transportistas activos nos corredores activos; ≥30% dos deals fechados com pedido de logística registado na plataforma.

### 5-A.3 O que foi alterado no schema (migration `20261208120000`)

| Área | Mudança |
|---|---|
| `connect_countries` | 15 → 54 países; região em 5 zonas (norte/oeste/este/central/austral); coluna `recs` (sadc, eac, ecowas, comesa, amu, igu, cemac, eccas, aes) |
| `connect_companies` | `company_type` (4 tipos); `tax_id` + `tax_id_type` (fim do NUIT único); `languages`, `payment_methods`, `currencies_accepted`, `export_markets`, `revenue_range_usd`, `afcfta_utilizador` |
| `connect_opportunities` | `scope` (corredor/regional/África); `origin_country`/`destination_country`; `service_category`; `photos` |
| Tabelas novas | `connect_logistics_profiles`, `connect_logistics_requests`, `connect_logistics_quotes`, `connect_logistics_matches`, `connect_verification_events` |
| Matching | `connect_match_score_detail` v2 (alcance + `export_markets` + rota logística); `connect_match_logistics_detail` + `connect_generate_logistics_matches` |

Especificação de formulários para implementar na app: **REGISTO_PAN_AFRICANO.md** (tipos de conta, campos por tipo, etiqueta fiscal por país, fluxo de pedidos/cotações, checklist Lovable).

---

## 6. PRODUTO E MATCHING — O QUE CONSTRUIR, EM QUE ORDEM

### 6.1 Fundação técnica (Meses 1–2) — já arrancada neste commit

- **Schema multi-tenant `connect_*`** (migrations `20261208090000` + `20261208120000` incluídas): países/regiões (54 países), setores, empresas com verificação em 4 níveis e 4 tipos de conta, oportunidades tipadas (comprar/vender/parceria/investimento/serviço), negócios, ratings bilaterais, matches com score, perfis/pedidos/cotações de logística — tudo com RLS e isolado do app logístico existente.
- **Match Score v2 transparente** implementado como função SQL — comercial: geografia 30%, setor 25%, necessidade (HS codes) 25%, tamanho 10%, reputação 10%; logístico: cobertura 50%, serviços 20%, reputação 15%, credenciais 15% — o utilizador vê o "porquê" do match (fonte de confiança, não caixa-preta).
- **Perfil empresarial público SEO** (`/company/{slug}`, schema.org) — o diretório público é também motor de aquisição orgânica.
- **Onboarding guiado** conforme REGISTO_PAN_AFRICANO.md (país primeiro, tipo de conta, etiqueta fiscal dinâmica).

### 6.2 Camada transacional (Meses 2–4)

- Listagens tipadas com filtros (país, corredor, HS code, verificação mínima, certificações, tipo de empresa);
- Chat de negociação (reutiliza o chat atómico) + **proposta estruturada PDF** (reutiliza gerador PDF);
- Rating bilateral pós-deal com tags (comunicação, qualidade, prazo, pagamento);
- Digest matinal WhatsApp/email: 3 matches + 1 alerta regulatório + 1 insight de corredor (reutiliza a infra do blog/WhatsApp já operacional).

### 6.3 Confiança como produto (Meses 3–8) — o verdadeiro moat

1. **Reputação portátil**: página de reputação exportável (PDF/VC futuro) — deals, ratings, tempo de resposta, países transacionados; segue a empresa para bancos e parceiros.
2. **Disputas com mediação de câmaras** (SLA 14 dias) — transforma a câmara parceira em árbitro com skin-in-the-game e a plataforma em terra neutra.
3. **Seguro de crédito comercial** via seguradora parceira (Atradius/Coface ou local) cotado no fluxo do deal.
4. **Verificação contínua** (expiração de NUIT/licenças/certificados com alerta automático) + trilha auditável em `connect_verification_events`.
5. **Fraude**: ML leve sobre padrões (rating manipulation, wash trading, ghosting) + revisão humana — a confiança quebra-se uma vez e a referência morre.

### 6.4 Pagamentos — PAPSS primeiro (Meses 6–12)

- **Trilho 1 — PAPSS**: liquidação bancária instantânea em moeda local, 150+ bancos; começar pelos corredores onde os bancos parceiros já estão ligados. Parceria institucional (não construir nada financeiro).
- **Trilho 2 — PSPs** (Flutterwave/Chipper/M-Pesa/e-Mola) para tickets pequenos e adiantamentos.
- **Escrow opcional** via parceiro de custódia + **factoring/trade finance** via banco parceiro (o gap de financiamento a SMEs em África é US$300 mil milhões — Afreximbank —, ou seja, crédito é produto de parceiro, não da plataforma).
- **Taxa de transação 1–2%** só quando a plataforma toca no dinheiro (escrow/pagamento). Antes disso, GMV documentado é grátis — é o combustível dos dados e do pitch.

### 6.5 Intelligence com pé no chão (Meses 6–12)

- **AfCFTA Tariff Finder** (widget público: produto × par de países → tarifa AfCFTA vs MFN) — barato, viral, autoridade instantânea;
- **Alertas regulatórios** curados por parceiros locais (câmaras/despachantes) + IA — começa manual, escala com dados;
- Dashboards país/setor só no Enterprise, quando os dados próprios forem suficientes para serem exclusivos. **Não comprar bases caras antes de monetizar.**

### 6.6 IA — o que já existe vale ouro

- Scouting contínuo com Nemotron/Groq (monitorizar licitações, feiras, notícias por HS code);
- Resumo e tradução de negociação PT/EN/FR dentro do chat (já há infra IA);
- Assistente de compliance ("o que preciso para exportar caju MZ→ZA?") sobre os checklists curados.
- **Não prometer**: agente autónomo negociador, digital twin completo, blockchain de credenciais — tudo Fase 4+, depois dos dados.

### 6.7 O que NÃO construir em 2026–2027

Globo animado de camiões, corredor-OS completo, data co-op, credenciais W3C, SSO SAML, marketplace de seguros multi-API. Cada item custa meses e nenhum cria densidade nem confiança. Lista do catálogo mantida como backlog Fase 4+.

---

## 7. MODELO DE RECEITA — TESTADO NA REALIDADE LOCAL

| Fonte | Quando entra | Preço/mecânica | Nota |
|-------|-------------|----------------|------|
| **Onboarding assistido** | Mês 1 | US$30–100/empresa (ou pago pela câmara/banco via MoU) | Receita mais rápida: converte o esforço de aquisição em receita e filtragem |
| **Pacote Comprador Âncora** | Mês 1 | US$300–500/mês por âncora (gestão dedicada, 20 matches garantidos) | 20 âncoras = US$6–10k/mês, financia a equipa da Onda 1 |
| **Free** | Mês 1 | US$0 — perfil, pesquisa, 3 leads/mês | Base de dados e efeito rede; sem pressão de conversão cedo |
| **Professional** | Mês 4–6 (após gates) | Teste A/B em moeda local (ex.: MZN 1.500–2.000 ≈ US$24–31) vs US$29 USD | Só quando o feed vale a pena pagar; preço em moeda local é sinal de respeito |
| **Enterprise** | Mês 9+ | US$299+/mês (multi-utilizador, API, data room, gestor) | Bancos, grandes exportadores, hubs |
| **Taxa de transação** | Quando escrow/PAPSS activo | 1–2% do valor | Não cobrar antes de tocar no fluxo financeiro |
| **Intelligence add-on** | Mês 12+ | US$99/mês | Quando os dados próprios forem exclusivos |

**Ano 1 realista**: 1.500–2.500 empresas × onboarding assistido + 30–40 âncoras → **US$120–250k de receita inicial**, suficiente para financiar a Onda 2 sem diluição agressiva.

---

## 8. FINANCIAMENTO — ESTÁDIO A ESTÁDIO

### 8.1 Fase 0 — Autofinanciamento + clientes (Meses 0–8)
- Receita de onboarding assistido + âncoras (§7) cobre a equipa mínima (§10.1).
- **Grants institucionais** ao alcance de um player moçambicano com tese AfCFTA: programas de digitalização de comércio de DFIs e fundos afiliados à Afreximbank/AfDB/IFC para SME trade. O AfCFTA Adjustment Fund (gerido pela Afreximbank/AFSA; estimado em **US$8–10 mil milhões**, com primeiros deals de US$10M já fechados) existe exactamente para acelerar comércio intra-africano — alinhar o programa de formalização de PMEs ao fundo é o caminho natural.

### 8.2 Pré-seed/Seed (Meses 8–14) — US$500k–1,5M quando os gates do §9 estiverem verdes
- **Tese de pitch**: (i) mercado — comércio intra-africano $213,8bn a crescer 5%+/ano para meta de 30%; (ii) prova — densidade e GMV do corredor 1; (iii) moat — dados transacionais + reputação portátil; (iv) equipa — operação viva em Moçambique.
- **Fundos activos em B2B/logística africana**: Outlierz Ventures (investiu Wasoko), Launch Africa, Norrsken22, Partech Africa, LoftyInc — mais angels de fintech/logística. DFIs com programas de venture como add-on, não como base.
- **Uso de fundos**: 50% produto/dados, 30% country leads + onboarding, 20% compliance/segurança.

### 8.3 Séries seguintes (Mês 18+) — só com motor de dados
- A "Série A africana" paga-se com: GMV documentado, taxa de conversão match→deal, e moats de dados. Com os 3 corredores a funcionar e ARR de US$1M+, a conversa muda de "promessa AfCFTA" para "renda provada por corredor".

---

## 9. MÉTRICAS E GATES — SEM NÚMERO, NÃO SE AVANÇA

| Gate | Métrica | Verde | Amarelo | Vermelho |
|------|---------|-------|---------|----------|
| G1 (Mês 3) | Empresas verificadas N3+ no corredor 1 | ≥250 | 100–250 | <100 → rever canais/âncoras |
| G1 | Matches→chat (30 dias) | ≥35% | 20–35% | <20% → revisar score/dados de perfil |
| G2 (Mês 6) | Deals fechados documentados/mês | ≥20 | 8–20 | <8 → lado procura fraco |
| G2 | Chat→deal | ≥10% | 5–10% | <5% → confiança/preço |
| G2 | Retenção digest (abertura/semana) | ≥40% | 25–40% | <25% → produto não tem hábito |
| G3 (Mês 12) | Empresas totais (2 ondas) | ≥2.000 | 1.000–2.000 | <1.000 → não abrir Onda 3 |
| G3 | GMV documentado acumulado | ≥US$5M | 2–5M | <2M → revisar categoria/corredor |
| G3 | NPS | ≥50 | 30–50 | <30 |
| G4 (Mês 24) | ARR | ≥US$500k | 250–500k | <250k → pivot de receita (serviços) |

**Disciplina:** abrir nova onda geográfica só com G2 verde na anterior. Referência constrói-se por repetição de sucesso visível, não por bandeiras num mapa.

---

## 10. EXECUÇÃO, EQUIPA, RISCOS E HIGIENE

### 10.1 Equipa mínima viável (Meses 1–12)
- **Fundador** — vendas institucionais (câmaras, bancos, âncoras) e produto;
- **1 dev fullstack core** (Supabase/React, pode ser part-time inicialmente);
- **2 country leads part-time** (MZ + ZA) — onboarding assistido e gestão de âncoras;
- +**IA/Lovable** como alavanca de engenharia (mantém o custo humano baixo);
- Estimativa de custo mensal núcleo: US$6–10k (estimativa; ajustar a salários locais reais).

### 10.2 Riscos topo-5 e mitigação
| Risco | Prob. | Impacto | Mitigação |
|-------|-------|---------|-----------|
| Lado procura fraco | Alta | Fatal | Âncoras pagas antes de escala; gates G1/G2 |
| Fraude/ghosting | Média | Alto | Verificação 4 níveis, rating duplo, disputas, ML de padrões |
| Pagamentos/regulatório | Alta | Alto | PAPSS + parceiros; nunca custodiar fundos próprios |
| Vendor lock (Lovable) | Média | Médio | Migrations versionadas, CI, paths de export (§10.4) |
| Concorrente bem financiado | Média | Alto | Velocidade nos 3 corredores + exclusividade nos MoUs de câmaras |

### 10.3 Marcas de qualidade da "referência"
- Cada deal documentado = caso de estudo com números reais (com autorização);
- Blog/notícias 2×/dia já existente → virar "Intra-African Trade Daily" (autoridade editorial);
- Índice público trimestral ("Índice AfriGlobal de Comércio Intra-Africano por corredor") — dados agregados anónimos, citável por media e instituições.

### 10.4 Independência técnica (arrancar este mês)
1. CI no GitHub (lint + testes) em cada push;
2. Todas as alterações de schema em migrations versionadas (padrão já iniciado);
3. Backup lógico mensal do Supabase (pg_dump) fora do vendor;
4. Caminho de export documentado (Vercel/Cloudflare Pages + Supabase self-host possível).

### 10.5 Segurança — ação imediata (executada neste commit)
- O ficheiro `.env` com chaves reais estava **commitado num repositório público**. Removido do HEAD neste commit; **as chaves expostas têm de ser rodadas hoje** (Supabase: nova anon key/service key + credenciais NVIDIA/Groq/WhatsApp se presentes). O histórico mantém a exposição — rotação é obrigatória; limpeza do histórico é opcional (git filter-repo) mas recomendada antes de qualquer pitch.
- `.gitignore` actualizado para bloquear `.env`, `*.local`, `node_modules`, `dist`, `supabase/.temp`.

---

## 11. PLANO 24 MESES — TRIMESTRE A TRIMESTRE

| Trim | Foco | Entregas | Metas |
|------|------|----------|-------|
| **T1** | Fundação + Corredor 1 | Schema connect_* aplicado (2 migrations); registo panafricano (4 tipos de empresa); perfil+verificação; feed+match v2; MoU CTA + 1 banco MZ; 50 âncoras contactadas | 250 empresas verificadas; 10 âncoras assinadas |
| **T2** | Transacional Corredor 1 | Listagens tipadas; chat+proposta PDF; rating duplo; digest matinal; módulo logística (pedidos+cotações) | 500 empresas (300 MZ+200 ZA); ≥30 transportistas activos; 20 deals/mês documentados |
| **T3** | Confiança + receita | Disputas; reputação portátil; pacote âncora pago; teste de preço Pro local | 20+ deals/mês; US$8–15k MRR; G2 verde |
| **T4** | Pagamentos + Onda 2 | PAPSS/parceiro no corredor 1; Tariff Finder; lançamento EAC (KNCCI/Equity) | 1.500 empresas; US$2M+ GMV documentado |
| **T5–T6** | Onda 2 + Enterprise | Corredor EAC a densidade; tier Enterprise; API pública v0; índice trimestral | 3.500+ empresas; US$10M GMV acumulado |
| **T7–T8** | Onda 3 + Série A | ECOWAS (Gana/Nigéria/CIV); escrow completo; intelligence Enterprise | 10.000 empresas; ARR ≥US$500k; seed/Série A |

---

## 12. CHECKLIST DOS PRÓXIMOS 7 DIAS

1. [ ] **Rodar todas as chaves expostas** (Supabase, NVIDIA, Groq, WhatsApp) — urgente;
2. [ ] Aplicar as duas migrations `connect_*` (núcleo + upgrade panafricano `20261208120000`) e validar RLS com 2 contas de teste reais;
3. [ ] Listar 20 compradores âncora do corredor 1 (importadores agro/manufatura ZA+MZ) com contactos;
4. [ ] Pedir reunião ao CTA (Confederação das Associações Económicas de Moçambique) com proposta de MoU;
5. [ ] Ativar CI (lint+tests) no repositório;
6. [ ] Definir o pacote e preço do onboarding assistido (ficha de 1 página);
7. [ ] Agendar IATF próxima edição + 2 feiras setoriais SADC no calendário.

---

## 13. FONTES (verificadas em 08/12/2026)

- Afreximbank, *African Trade Report 2025* — comércio intra-africano US$213,8bn (2025), +5,5% vs 2024; ~14,6% do total; GTI 8→38 países (afreximbank.com / African Trade Report 2025 PDF).
- Afreximbank — *IATF2025 ends on high note with record $48.3 billion in deals signed* (Argel, set/2025; 2.000+ expositores, 35.000 participantes).
- PAPSS — papss.com + comunicado "Bank of Algeria joins PAPSS" (2025): 18 países, 150+ bancos comerciais, 14 switches; rede em expansão (atualizações 2026 apontam 28 países).
- Afreximbank — AfCFTA Adjustment Fund: gestão Afreximbank/AFSA; necessidades estimadas US$8–10bn; 1º deal do Credit Fund US$10M (Telecel Global); facility US$1bn + grant US$10M.
- Afreximbank — gap de financiamento a SMEs em África: US$300 mil milhões (factoring).
- UNU-WIDER — formalização em Moçambique: 90% das empresas e 80% da força de trabalho informais, 38% do PIB.
- TechCabal Insights / WeeTracker (2025) — Wasoko $141,5M, TradeDepot $120M; merger Wasoko-MaxAB (2024, 450k retalhistas); wind-down de marketplaces e pivô fintech em 2025; OmniRetail rentável (allbusiness.africa, 2026).
- tralac.org — AfCFTA FAQ (mai/2025): liberalização de 90% das linhas tarifárias; 7% sensíveis; 3% excluídas.

*Estimativas internas (custos, preços, faixas de receita) estão marcadas como estimativas e devem ser validadas com dados reais da operação.*
