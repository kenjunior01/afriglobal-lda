# ESTUDO ESTRATÉGICO: AFRIGLOBAL CONNECT
## A Infraestrutura Digital para Negócios em África — Visão $100M+

---

## 1. CONTEXTO MACRO: POR QUE AGORA, POR QUE ÁFRICA

### 1.1 AfCFTA (Área de Livre Comércio Continental Africana)
- **54 países**, **1,4 mil milhões de pessoas**, **PIB combinado $3,4 triliões** (2025)
- Tarifas zeradas em 90%+ das linhas tarifárias — **maior área de livre comércio do mundo por nº de países**
- Implementação faseada: 2021–2030. **Estamos no meio** — janela de 5 anos para ser a infraestrutura padrão

### 1.2 O Problema Real: Fragmentação, não Falta de Oferta
| Barreira | Impacto |
|----------|---------|
| Não sei quem compra/vende no país X | 70% das PMEs não exportam |
| Não confio no contraparte | Custo de due diligence > valor do deal |
| Pagamentos transfronteiriços lentos/caros | 3–15 dias, 5–15% spread |
| Logística opaca | Não sei custo/lead time real |
| Regulamentos diferentes por país | Advogado local = $2–10k/deal |

**A AfriGlobalConnect resolve as 3 primeiras nativamente; as 2 últimas via parceiros agregados.**

### 1.3 Demografia = Oportunidade
- **Idade média: 19 anos** — força de trabalho mais jovem do mundo
- **Urbanização: 43% → 60% (2050)** — novas cidades, novos consumidores, novas cadeias de valor
- **Empreendedorismo por necessidade** — 22% da população adulta empreende (maior taxa global)

---

## 2. ANÁLISE DO ACTUAL AFRIGLOBAL (MOÇAMBIQUE) — ATIVOS REUTILIZÁVEIS

### 2.1 Infraestrutura Técnica Pronta (Zero Reescrita)
```
✅ Supabase project multi-tenant ready
✅ Auth: email + Google + Apple + Microsoft + Lovable + verificação BI/NUIT/selfie
✅ RLS por país, empresa, papel (admin, shopper, seller, driver, team)
✅ Edge Functions: 20+ (IA, chat, notificações, blog, transport, check-in, webhook)
✅ Realtime: chat, avisos, tracking, dashboards
✅ PWA offline-first, mobile-first, RTL-ready
✅ Design system: shadcn + Tailwind + motion tokens + dark/light
✅ PDF generation: notas, recibos, propostas (profissional, paginado)
✅ IA integrada: Nemotron 3 Ultra (primário) + Groq (fallback) — tool-use, RAG, streaming
✅ WhatsApp Business API + Email (transactional + marketing)
✅ Multi-idioma: PT/EN (estrutura para + FR/AR/SW)
✅ Marketplace provincial: sellers, produtos, "Procura-se", GPS, verificação
✅ Chat atómico: mensagens + anexos + participantes server-verified
✅ Dashboard admin/cliente/shopper: gráficos, exportação, animações
✅ Blog automático 2x/dia com fontes reais + IA
```

### 2.2 O Que **NÃO** Levar (Evita Bloat)
- Globo animado / rastreio de camiões / calculadora frete
- Painel motorista / check-in GPS de entrega
- Blog logística Moçambique
- Códigos de recolha / recibos de transporte

---

## 3. VISÃO AFRIGLOBAL CONNECT — "A INFRAESTRUTURA DIGITAL PARA NEGÓCIOS EM ÁFRICA"

### 3.1 Posicionamento Único
| Não Somos | Somos |
|-----------|-------|
| LinkedIn africano (feed social, likes) | **Marketplace B2B + Intelligence + Matchmaking** |
| Alibaba (produtos genéricos, China-centric) | **Serviços, commodities, tecnologia, investimento — África-para-África** |
| Crunchbase (dados estáticos, US-centric) | **Dados vivos, transacionais, regulatórios por país africano** |
| ZoomInfo (contactos, cold outreach) | **Leads qualificadas + introdução warm + due diligence assistida** |

**Sweet spot:** **LinkedIn + Crunchbase + Alibaba + ZoomInfo** — só para África, só B2B, só transacional.

### 3.2 Duas Missões Simultâneas (O "Boost Duplo")

#### A) **Formar Novos Empreendedores** (Lado da Oferta)
```
Universidade/Incubadora → Perfil Empresarial Guiado
    ↓
Validação BI/NUIT/selfie + Mentor IA (plano de negócio, mercado, compliance)
    ↓
Primeira listagem no Marketplace + Match Score com compradores reais
    ↓
Primeira venda → Rating + Acesso a financiamento (parceiros: bancos, VC, DFIs)
```

#### B) **Escalar Empresas Existentes** (Lado da Procura + Oferta)
```
Empresa estabelecida → Perfil completo (produtos, certificações, capacity, track record)
    ↓
Intelligence Dashboard: "Quem compra o que você vende em 12 países"
    ↓
Match Score automático → Introdução warm + NDA + Proposta via chat + PDF
    ↓
Fecho → Escrow opcional + Logística agregada + Pagamento local
    ↓
Rating bilateral → Reputação portátil (usa-se noutros países)
```

---

## 4. ARQUITETURA DE PRODUTO — 3 CAMADAS

### Camada 1: **Opportunity Feed** (O Coração Diário)
```
Para cada utilizador (empresa/investidor/freelancer):
┌─────────────────────────────────────────────────────────────┐
│ 🎯 3 NOVAS OPORTUNIDADES PARA SI HOJE                       │
│                                                              │
│ 1. Empresa Quénia (Agro) procura 500 ton milho/mês          │
│    Match 92% | Você: exportador Moçambique | Ver detalhes  │
│                                                              │
│ 2. Investidor Dubai (Fintech) $500k–2M Seed                 │
│    Match 78% | Você: startup pagamentos Maputo | Conectar  │
│                                                              │
│ 3. Distribuidor Joanesburgo procura parceiro Maputo         │
│    Match 85% | Você: logística last-mile | Iniciar chat    │
└─────────────────────────────────────────────────────────────┘
```
**Algoritmo Match Score (v1):**
- Geografia (país/região/corredor logístico) — **30%**
- Setor + sub-setor (taxonomia AfCFTA) — **25%**
- Necessidade declarada vs. oferta declarada — **25%**
- Tamanho/volume compatível — **10%**
- Reputação (ratings, volume histórico, verificação) — **10%**

### Camada 2: **Marketplace B2B Transacional**
| Tipo de Listagem | Exemplo | Fluxo |
|------------------|---------|-------|
| **Procuro (Buy)** | "500 ton milho/mês, Malawi/Moçambique, pagamento LC 90d" | Match → Chat → Proposta PDF → Contrato → Escrow → Logística |
| **Ofereço (Sell)** | "Castanha caju processada, 20 ton/mês, certificado HACCP" | Público → Descoberta → Match reverso |
| **Parceria** | "Procuro distributor Angola para bebidas artesanais" | Perfil parceiro → NDA → Termos → JV |
| **Investimento** | "Seed $300k, healthtech, Moçambique+Zâmbia" | Pitch deck → Data room → Term sheet |
| **Serviço** | "Despachante aduaneiro Maputo-Beira, 15 anos exp." | Contrato serviço → SLA → Fatura |

### Camada 3: **Intelligence & Compliance Layer** (O Moat)
```
┌────────────────────────────────────────────────────────────┐
│  INTELLIGENCE DASHBOARD (por empresa/país/setor)           │
├────────────────────────────────────────────────────────────┤
│  📈 Tendências: "Solar no Quénia +22% YoY; 340 buyers"    │
│  🌍 Corredores: "Maputo-Joburg: 3 dias, $0,12/kg via N4"  │
│  💰 Financiamento: "Banco X abriu linha $5M agro Moç"     │
│  📋 Regulamento: "Novo requisito fitossanitário Zâmbia"   │
│  🏢 Empresas: "Top 10 importadores milho Gana (perfis)"   │
│  ⚖️  Compliance: "Checklist exportação Moç→Quénia (PDF)"  │
└────────────────────────────────────────────────────────────┘
```
**Fontes de dados:** Afreximbank, UN Comtrade, AfCFTA Secretariat, câmaras de comércio, bancos centrais, parceiros logísticos, dados próprios da plataforma (anonimizados, agregados).

---

## 5. GO-TO-MARKET: EFEITO REDE DESDE DIA 1

### 5.1 Estratégia "Country Pods" (5 países iniciais)
| País | Idioma | Hub Logístico | Parceiro-chave | Alvo Q1 |
|------|--------|---------------|----------------|---------|
| **Moçambique** | PT | Maputo-Beira-Nacala | CTA, BCI, Standard Bank | 200 empresas |
| **Quénia** | EN/SW | Nairobi-Mombasa | KNCCI, Equity Bank, Safaricom | 300 empresas |
| **Gana** | EN | Tema-Takoradi | GEPA, GCB, GEA | 200 empresas |
| **África do Sul** | EN/AF | Joburg-Durban-Cape | SACCI, Standard Bank, Transnet | 500 empresas |
| **Ruanda** | EN/FR | Kigali | RDB, BNR, RRA | 100 empresas |

**Total piloto: 1.300 empresas verificadas** — massa crítica para matching cruzado.

### 5.2 Aquisição B2B (Não B2C)
| Canal | Tática | CAC Estimado |
|-------|--------|--------------|
| **Câmaras de Comércio** | MoU: "Plataforma oficial de internacionalização" | $50–100 |
| **Bancos/DFIs** | Co-branded: "AfriGlobal Connect powered by Banco X" | $30–80 |
| **Incubadoras/Hubs** | Onboarding batch: 20 startups/sessão | $20–50 |
| **Feiras/Eventos** | Stand + demo ao vivo (Intra-African Trade Fair, etc.) | $100–200 |
| **Referência** | "Convide seu comprador/fornecedor → 1 mês grátis Premium" | $10–30 |

### 5.3 Retenção: Valor Diário
- **Digest matinal** (email/WhatsApp): 3 oportunidades + 1 insight + 1 alerta regulatório
- **Match Score semanal**: "Novas 5 empresas compatíveis esta semana"
- **Rating bilateral**: Após cada deal → reputação portátil
- **Comunidade por setor**: Grupos WhatsApp/Telegram moderados (agro, fintech, logística, manufatura)

---

## 6. MODELO DE RECEITA — ESCALÁVEL, RECORRENTE, ALINHADO

| Tier | Preço | Inclui | Alvo |
|------|-------|--------|------|
| **Free** | $0 | Perfil, pesquisa, 3 leads/mês, digest semanal | Validação, top of funnel |
| **Professional** | $29/mês | Leads ilimitadas, contacto directo, analytics, destaque, PDF propostas | PMEs, exportadores, freelancers |
| **Enterprise** | $299/mês | Multi-utilizador, API, data room, compliance pack, gestor dedicado | Grandes exportadores, bancos, VCs, hubs logísticos |
| **Transaction %** | 1–2% | Escrow + logística + pagamento (opcional, só se usar) | Deals fechados na plataforma |
| **Intelligence Add-on** | $99/mês | Dashboard completo, alertas personalizados, relatórios país/setor | Analistas, strategists |

**Projeção conservadora (Ano 2):**
- 5.000 Free → 1.000 Pro ($348k ARR) + 100 Ent ($359k ARR) + 2% transações ($200k) = **~$900k ARR**
- **Ano 3**: 25k Free → 5k Pro + 500 Ent + 3% transações = **~$6M ARR**
- **Ano 5**: Pan-africano 20 países → **$50M+ ARR** (network effects compõem)

---

## 7. ROADMAP EXECUTÁVEL — O QUE FAZER **HOJE** (Semana 1)

### Semana 1: Fundação Técnica (2–3 dias)
```
[ ] 1. Criar monorepo (Turborepo/Nx) com apps/logistics + apps/connect
[ ] 2. Extrair packages/shared: ui, auth, chat, notifications, pdf, marketplace-core
[ ] 3. Migrações Supabase: adicionar app_id, country_id, company_id, verification_level
[ ] 4. RLS policies multi-tenant (isolamento por app + país)
[ ] 5. Deploy apps/connect no Vercel (subdomínio connect.afriglobal.lda)
[ ] 6. Onboarding flow: Perfil Empresarial (reutiliza verificação BI/NUIT/selfie)
```

### Semana 2: Opportunity Feed + Match Score (3–4 dias)
```
[ ] 7. Schema: opportunities (tipo, setor, país, volume, necessidades, status)
[ ] 8. API: create/list/match opportunities (edge function + PostgREST)
[ ] 9. Algoritmo Match Score v1 (SQL function + cache Redis)
[ ] 10. UI: Feed diário personalizado + filtros avançados
[ ] 11. Digest email/WhatsApp matinal (template + agendamento cron)
```

### Semana 3: Marketplace Transacional (4–5 dias)
```
[ ] 12. Listagens públicas (SEO-friendly, schema.org Organization/Product)
[ ] 13. Chat de negociação (reutiliza package chat + IA sumário)
[ ] 14. Proposta PDF automática (reutiliza package pdf)
[ ] 15. NDA digital + Data room simples (arquivos privados por conversa)
[ ] 16. Rating bilateral pós-deal (trigger automático)
```

### Semana 4: Intelligence + Compliance (3–4 dias)
```
[ ] 17. Ingestão dados: Afreximbank, UN Comtrade, AfCFTA tariff schedule
[ ] 18. Dashboard: tendências, corredores, financiamento, regulamentos
[ ] 19. Checklist compliance por corredor (PDF dinâmico)
[ ] 20. Alertas personalizados (cron + edge function)
```

### Semana 5–6: Piloto 5 Países (Paralelo)
```
[ ] 21. Parcerias: MoU com 1 câmara + 1 banco por país
[ ] 22. Onboarding batches: 20 empresas/semana por país (assistido)
[ ] 23. Suporte WhatsApp dedicado (equipa local part-time)
[ ] 24. Métricas: match rate, chat→deal conversion, NPS, retention
```

### Semana 7–8: Iteração + Escala
```
[ ] 25. Match Score v2 (ML: collaborative filtering + content-based)
[ ] 26. Escrow + pagamentos (Flutterwave/Chipper/M-Pesa APIs)
[ ] 27. Logística agregada (cotação multi-transportador via API)
[ ] 28. API pública + webhooks (para ERPs, CRMs parceiros)
```

---

## 8. RISCOS CRÍTICOS E MITIGAÇÃO

| Risco | Probabilidade | Impacto | Mitigação |
|-------|---------------|---------|-----------|
| **Fraca adesão lado procura** | Alta | Fatal | Começar com **buyers anchors** (grandes importadores, bancos, VCs) — 20 por país |
| **Fraude/ghosting** | Média | Alto | Verificação obrigatória + rating bilateral + escrow opcional + seguro trade (parceiro) |
| **Regulamentos divergentes** | Alta | Médio | Compliance pack por país (PDF) + parceiros legais locais (revenue share) |
| **Pagamentos transfronteiriços** | Alta | Alto | Agregar Flutterwave, Chipper, M-Pesa, SWIFT — não construir |
| **Concorrente bem financiado** | Média | Alto | Moat = **dados transacionais próprios + reputação portátil + compliance layer** |
| **Equipa insuficiente** | Média | Alto | Contratar 1 Country Lead por país (part-time → full-time) + 2 devs core |

---

## 9. O "BOOST" PARA NOVOS E EXISTENTES — PROGRAMAS CONCRETOS

### Para Novos Empreendedores (Formação → Primeira Venda)
```
PROGRAMA "PRIMEIRO NEGÓCIO ÁFRICA"
├── Semana 1: Perfil + Verificação + Plano de Negócio (IA mentor)
├── Semana 2: Market Research (Intelligence Dashboard) + Validação Oferta
├── Semana 3: Listagem no Marketplace + Primeiros Matches
├── Semana 4: Primeiro Chat → Proposta → Deal (com mentor humano opcional)
├── Pós-deal: Rating + Acesso a Micro-crédito (parceiro banco/DFI)
└── Alumni: Rede de mentores + Investor Demo Day trimestral
```

### Para Empresas Estabelecidas (Escala → Novos Mercados)
```
PROGRAMA "EXPANSÃO PAN-AFRICANA"
├── Auditoria: Perfil completo + Capacity + Certificações + Track Record
├── Intelligence: "Onde seu produto tem demanda não atendida" (relatório PDF)
├── Matchmaking: 50+ introduções qualificadas/mês (gestor dedicado)
├── Compliance: Checklist por país-alvo + Parceiro legal local
├── Logística: Cotação multi-modal + Seguro cargo (parceiro)
├── Pagamento: Linha de crédito exportação + FX hedging (parceiro banco)
└── Resultados: Dashboard KPIs (leads, meetings, deals, revenue, países)
```

---

## 10. INTERCÂMBIO ENTRE PAÍSES — ONDE O VALOR EXPLÓDE

### Corredores Prioritários (Volume + AfCFTA Ready)
| Corredor | Produtos/Serviços Chave | Barreira Atual | Oportunidade Connect |
|----------|-------------------------|----------------|----------------------|
| **Moçambique ↔ África do Sul** | Agro, minerais, logística, manufatura | Fronteira lenta, info assimétrica | Match agro + logística integrada |
| **Quénia ↔ Uganda/Ruanda/Tanzânia** | Fintech, agro, manufatura, serviços | Pagamentos, padrões | East Africa single market via platform |
| **Gana ↔ Nigéria ↔ Costa do Marfim** | Cacau, óleo palma, tech, serviços | Não-tarifárias, confiança | West Africa trade corridor |
| **Egito ↔ Sudão/Etiópia/Quénia** | Têxtil, agro, farmacêutica, logística | Regulamentos, moeda | North-East Africa bridge |
| **Marrocos/Tunísia ↔ África Ocidental** | Autopeças, fosfato, renewable, tech | Linguagem, standards | Maghreb-Subsaara gateway |

### O Efeito Multiplicador
```
1 deal fechado Moçambique → Quénia
    ↓
Rating bilateral gerado (portátil)
    ↓
Mesmo vendedor visível para Gana, Nigéria, África do Sul
    ↓
Comprador Gana vê rating + histórico → confia → fecha deal
    ↓
Rede cresce exponencialmente (Metcalfe: V ∝ n²)
```

---

## 11. PRÓXIMOS PASSOS IMEDIATOS — DECISÃO HOJE

### Opção A: **Começar Já (Recomendado)**
> Você autoriza → Eu inicializo monorepo + app `connect` + schema multi-tenant + packages partilhados **hoje**.
> Semana 1: fundação técnica pronta. Semana 2: Feed + Match. Semana 3: Marketplace. Semana 4: Intelligence.
> Piloto 5 países inicia em paralelo (você lidera parcerias, eu construo).

### Opção B: **Validar Primeiro (Menor Risco)**
> Criar landing page `connect.afriglobal.lda` + formulário "Quero ser piloto" + deck 1-pager.
> Coletar 100+ inscrições qualificadas (empresa, país, setor, necessidade) em 2 semanas.
> Só então construir.

### Opção C: **Híbrido (Pragmático)**
> Semana 1: Fundação técnica + landing page + formulário.
> Semana 2: Feed + Match + onboarding assistido das primeiras 20 inscrições.
> Decisão de escala baseada em métricas reais (match rate, chat rate, NPS).

---

## 12. MINHA RECOMENDAÇÃO PESSOAL

**Faça a Opção C.** Por quê:

1. **Você já tem 90% da infraestrutura** — o custo marginal de tentar é baixo
2. **O timing AfCFTA não espera** — janela de 5 anos, estamos no ano 4
3. **Moçambique é seu laboratório** — 200 empresas verificadas = prova de conceito real
4. **Receita recorrente B2B** — muito mais previsível que logística operacional
5. **Impacto real** — cada deal fechado = empregos, renda, integração continental

**O que preciso de você para começar HOJE:**
- [ ] Confirmação "Vamos" (Opção C)
- [ ] Acesso ao Meta Business Manager para WhatsApp Business (já no roadmap)
- [ ] 1 contato em câmara de comércio/banco em **Quénia, Gana, África do Sul, Ruanda** (para MoUs)
- [ ] Decisão: `connect.afriglobal.lda` (subdomínio) ou `afriglobalconnect.com` (domínio próprio)

---

**Fim do estudo.** Pronto para executar quando você disser.