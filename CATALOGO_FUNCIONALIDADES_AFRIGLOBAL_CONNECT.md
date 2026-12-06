# AFRIGLOBAL CONNECT — CATÁLOGO COMPLETO DE FUNCIONALIDADES
## Gerais + Revolucionárias + Inovadoras (Tudo o que faz sentido)

---

## A. FUNCIONALIDADES GERAIS (BASELINE — OBRIGATÓRIAS PARA CREDIBILIDADE)

### A1. Identidade & Acesso
| Funcionalidade | Descrição | Reutiliza do Actual |
|----------------|-----------|---------------------|
| **Perfil Empresarial Completo** | Nome, NUIT/BI, país, setor (taxonomia AfCFTA HS 6 dígitos), tamanho, certificações, capacity, website, contactos, descrição multilíngue | ✅ Verificação BI/NUIT/selfie |
| **Verificação em Camadas** | Nível 1: Email/Telefone | Nível 2: Documentos (BI, NUIT, licença) | Nível 3: Selfie + liveness | Nível 4: Auditoria presencial (parceiro) | ✅ Base |
| **Equipa & Papéis** | Multi-utilizador por empresa: Owner, Admin, Sales, Procurement, Legal, Finance — cada um com permissões granulares | ✅ RLS por papel |
| **SSO Empresarial** | SAML/OIDC (Azure AD, Google Workspace, Okta) para empresas Enterprise | Novo |
| **API Keys & Webhooks** | Chaves por ambiente (sandbox/prod), webhooks para eventos (nova lead, match, deal, rating) | Novo |

### A2. Marketplace & Descoberta
| Funcionalidade | Descrição |
|----------------|-----------|
| **Listagens Tipadas** | 5 tipos: Procuro (Buy), Ofereço (Sell), Parceria (JV/Distribuição), Investimento (Equity/Debt/Grant), Serviço (B2B) |
| **Taxonomia Unificada** | Setor (AfCFTA HS + NAICS), Sub-setor, Produto/Serviço (GS1 GPC), Certificações (ISO, HACCP, Orgânico, etc.) |
| **Filtros Avançados** | País/região, corredor logístico, volume/valor, prazo, Incoterms, moeda, certificações exigidas, verificação mínima |
| **Página Pública SEO** | `/company/{slug}` — schema.org Organization + Product/Service, Open Graph, sitemap automático |
| **Directório por País/Setor** | `/directory/mozambique/agriculture` — paginado, filtros laterais, export CSV |
| **Guardar Pesquisas & Alertas** | "Notifique-me quando aparecer: milho, Malawi, >100 ton/mês, verificado Nível 3+" |

### A3. Matchmaking & Oportunidades
| Funcionalidade | Descrição |
|----------------|-----------|
| **Opportunity Feed Diário** | 3–5 matches personalizados por utilizador (algoritmo Match Score) |
| **Match Score Transparente** | Breakdown: Geografia 30%, Setor 25%, Necessidade 25%, Tamanho 10%, Reputação 10% — utilizador vê *porquê* |
| **Match Reverso** | "Quem procura o que eu ofereço?" — lista de compradores compatíveis com o meu perfil |
| **Introdução Warm** | Botão "Solicitar introdução" → notifica contraparte → se aceita, abre chat com contexto pré-preenchido |
| **Compatibilidade de Equipa** | Match entre *equipas* (não só empresas) — ex: equipa procurement vs. equipa sales |

### A4. Negociação & Transação
| Funcionalidade | Descrição | Reutiliza |
|----------------|-----------|-----------|
| **Chat de Negociação** | Thread por oportunidade, participantes verificados, anexos privados, IA sumário, busca full-text | ✅ Chat atómico + IA |
| **Proposta Estruturada** | Template: Produto, Especificações, Preço (Incoterms, moeda), Prazo, Pagamento, Certificações, Validade — gera PDF automático | ✅ PDF generation |
| **NDA Digital** | 1-clique: NDA mútuo padrão (juridicamente revisto por país) → assinatura eletrónica → acesso a Data Room | Novo |
| **Data Room Simples** | Pasta partilhada por conversa: certificados, specs, fotos, relatórios, financeiros — controlo de acesso + watermark + auditoria | Novo |
| **Contra-proposta & Versões** | Versionamento de propostas, diff visual, histórico completo — imutável para evidência | Novo |
| **Deal Closure** | Botão "Acordámos" → gera contrato PDF pré-preenchido → assinatura dupla → registo no ledger interno + rating trigger | Novo |
| **Escrow Opcional** | Integração Flutterwave/Chipper/M-Pesa Escrow — fundos retidos até confirmação de entrega/documentos | Novo (parceiro) |
| **Logística Agregada** | Cotação multi-transportador (marítimo, aéreo, rodoviário, ferroviário) via API parceiros — tracking unificado | Novo (parceiro) |

### A5. Reputação & Confiança
| Funcionalidade | Descrição |
|----------------|-----------|
| **Rating Bilateral Pós-Deal** | Escala 1–5 + tags (Comunicação, Qualidade, Prazo, Pagamento, Documentação) + comentário privado — só visível após ambos rating |
| **Reputação Portátil** | Perfil público mostra: Volume total, Nº deals, Rating médio, Tempo médio resposta, Taxa fecho, Países transaccionados — *segue a empresa para todo o lado* |
| **Verificação Contínua** | Re-verificação anual automática + alerta se documento expira (licença, certificado, NUIT) |
| **Dispute Resolution** | Mediação opcional (parceiro câmara comércio) → arbitragem vinculativa → registo no perfil (transparência) |
| **Seguro de Crédito Comercial** | Parceria com seguradora (ex: Atradius, Coface, local) — protege vendedor se comprador não paga | 

### A6. Intelligence & Insights
| Funcionalidade | Descrição |
|----------------|-----------|
| **Dashboard País/Setor** | Volume transaccionado, tendências YoY, top compradores/vendedores, preços médios, lead times, riscos |
| **Corredor Logístico Live** | Maputo→Joburg: custo/kg, tempo, frequência, transportadores, incidências — actualizado semanalmente |
| **Alertas Regulatórios** | "Novo requisito fitossanitário Zâmbia (Decreto 12/2024) — afeta milho, soja, trigo — prazo 60 dias" |
| **Financiamento Disponível** | Linhas de crédito exportação, factoring, supply chain finance, VC/DFI tickets — match com perfil empresa |
| **Relatórios Personalizados** | "Mercado de caju processado na UE — 50 páginas, fontes, contactos" — gerado a pedido (paid add-on) |

### A7. Pagamentos & Financeiro
| Funcionalidade | Descrição |
|----------------|-----------|
| **Multi-moeda & FX** | Cotação em USD/EUR/ZAR/MZN/KES/GHS/NGN/XOF — taxa do dia (Frankfurter) + spread transparente |
| **Termos de Pagamento** | LC, DP/DA, Open Account, Factoring, BNPL B2B, Pay on Delivery — template por país |
| **Facturação Automática** | Gera fatura compliant (SAFT Moçambique, e-TIMS Quénia, VAT SA, etc.) a partir do deal fechado |
| **Reconciliação** | Match fatura ↔ pagamento ↔ extrato bancário (open banking APIs onde disponível) |

### A8. Comunicação & Notificações
| Funcionalidade | Descrição | Reutiliza |
|----------------|-----------|-----------|
| **Digest Matinal** | Email + WhatsApp: 3 oportunidades + 1 insight + 1 alerta regulatório + 1 KPI semanal | ✅ WhatsApp + Email |
| **Notificações Tempo Real** | In-app bell + push PWA + WhatsApp (opcional) — nova lead, match, mensagem, prazo, rating |
| **Chat WhatsApp Business** | Continuar conversa no WhatsApp (deep link) — sincroniza histórico bidireccional | ✅ WhatsApp API |
| **Videochamada Integrada** | 1-clique no chat (WebRTC) — gravação opcional + transcrição IA → anexa à conversa | Novo |

### A9. Admin & Compliance (Plataforma)
| Funcionalidade | Descrição |
|----------------|-----------|
| **KYC/AML Automatizado** | Sanctions screening (Dow Jones/Refinitiv), PEP check, adverse media — no onboarding + monitoramento contínuo |
| **Relatórios Regulatórios** | AfCFTA trade stats, central bank FX reports, tax authority SAFT — geração automática |
| **Auditoria Completa** | Log imutável de todas as acções sensíveis (acesso data room, assinatura, pagamento, rating) |
| **Moderação & Fraude** | ML detecta: perfis fake, ghosting sistemático, rating manipulation, wash trading — auto-flag + review humano |

---

## B. FUNCIONALIDADES REVOLUCIONÁRIAS / INOVADORAS (O "MOAT" — DIFERENCIAÇÃO REAL)

### B1. **Business Digital Twin** (Gêmeo Digital da Empresa)
> *Uma representação viva, actualizada em tempo real, da capacidade comercial da empresa — usada para matching automático, financiamento, seguros, logística.*

| Componente | Inovação |
|------------|----------|
| **Capacity Profile Dinâmico** | "Tenho 500 ton/mês milho, certificado HACCP, capacidade armazenagem 2000 ton, lead time 14 dias" — actualizado pelo utilizador ou via ERP/API |
| **Cash Flow Projection** | Baseado em deals pipeline + termos pagamento + histórico → score de crédito em tempo real para bancos/DFIs |
| **Risk Profile** | Concentração geográfica, concentração cliente, exposição cambial, compliance gaps — dashboard partilhável com parceiros (permissionado) |
| **Simulation Engine** | "E se eu exportar 1000 ton para Quénia?" → simula custo logística, tarifa AfCFTA, FX risk, prazo, ROI, cash flow impact |

### B2. **Autonomous Trade Agent** (Agente de Comércio Autónomo)
> *IA que age em nome da empresa 24/7: descobre oportunidades, qualifica, negocia termos padrão, pré-aprova deals dentro de guardrails definidos.*

| Capacidade | Exemplo |
|------------|---------|
| **Scouting Contínuo** | Monitora 50+ fontes (comtrade, licitações, feiras, news, redes parceiras) → alerta só oportunidades >85% match |
| **Negociação de Termos Padrão** | "Meu guardrail: preço ≥ $X, pagamento LC 60d, Incoterms FOB Maputo" → agente contra-propõe automaticamente dentro dos limites |
| **Due Diligence Automatizada** | Antes de apresentar match: verifica sanctions, rating contraparte, capacity fit, compliance país-alvo — relatório 1-pager |
| **Pipeline Management** | Kanban automático: Descoberto → Qualificado → Negociando → Contrato → Entrega → Pago → Rated — move stages via eventos |

### B3. **Pan-African Trade Corridor OS** (Sistema Operativo de Corredores)
> *Não só matchmaking — infraestrutura que torna o comércio *fisicamente* mais fácil, barato e rápido.*

| Módulo | Função |
|--------|--------|
| **Corredor Virtual** | Maputo-Nairobi: agrega transportadores, armazéns, despachantes, seguros, bancos — cotação porta-a-porta em 1 clique |
| **Documentação Unificada** | Gera *todos* os docs do corredor: Bill of Lading, Certificado Origem AfCFTA, Fitossanitário, Comercial, Seguro, Carta Crédito — preenchimento único |
| **Tracking Unificado** | Container/Tracking ID único → eventos de todos os transportadores normalizados → ETA preditivo (ML) → alertas proactivos |
| **Pagamento Corredor** | Multi-leg: paga transportador Moçambique em MZN, armazém Zâmbia em ZMW, despachante Quénia em KES — 1 transferência plataforma → liquidação local |

### B4. **Reputação Portátil Baseada em Blockchain (Opcional/Progressivo)**
> *Não criptomoeda — credenciais verificáveis (W3C VC) para confiança sem intermediário.*

| Caso de Uso | Valor |
|-------------|-------|
| **Verifiable Deal History** | Rating + volume + contraparte assinados criptograficamente — empresa leva para qualquer plataforma/banco/seguradora |
| **Certificados Verificáveis** | ISO, HACCP, Orgânico emitidos por entidade certificadora → VC no wallet da empresa → verificável instantaneamente por qualquer contraparte |
| **KYC Reutilizável** | KYC nível 3 feito na Connect → VC assinado → banco parceiro aceita sem repetir — revenue share com plataforma |

### B5. **Intelligence Coletiva Anonimizada (Data Co-op)**
> *Empresas contribuem dados anonimizados → recebem intelligence agregada de volta — rede de dados que melhora com escala.*

| Dado Contribuído (anon) | Insight Recebido |
|-------------------------|------------------|
| Preço pago por milho (Moç→Quénia, Q1 2024) | Benchmark: "Você pagou 12% acima da mediana do corredor" |
| Lead time real transporte | "Corredor Maputo-Beira-Nacala: mediana 14 dias, P90 21 dias" |
| Taxa de default compradores | "Importadores Quénia agro: 2.3% default 12m — abaixo da média 4.1%" |
| Certificações exigidas por mercado | "UE exige GlobalGAP + GRASP para frutas — 87% dos buyers pedem" |

### B6. **Marketplace de Serviços Trade-Finance Integrado**
> *Não só match comprador-vendedor — marketplace de *todos* os serviços que tornam o deal possível.*

| Categoria | Provedores (agregados via API) |
|-----------|-------------------------------|
| **Financiamento** | Bancos locais, DFIs (Afreximbank, AfDB, IFC), Fundos VC, Factoring, Supply Chain Finance, BNPL B2B |
| **Seguros** | Crédito comercial, Carga, Responsabilidade, Political Risk — cotação instantânea via API |
| **Logística** | Transitários, Linhas marítimas, Aéreas, Rodoviárias, Ferroviárias, Armazéns, Last-mile |
| **Compliance** | Despachantes aduaneiros, Labs fitossanitários, Certificadoras, Advogados trade, Consultores AfCFTA |
| **Pagamentos** | Flutterwave, Chipper Cash, M-Pesa, e-Mola, MoMo, SWIFT, Stablecoins (USDC/USDT on-ramp) |
| **Serviços Digitais** | ERP lite, Contabilidade, Tradução jurídica, Due diligence, ESG reporting, Carbon credits |

### B7. **Programa "Primeiro Negócio África" — Incubação Embutida**
> *Funcionalidade nativa da plataforma: onboarding guiado + mentor IA + mentor humano + primeira venda garantida (via buyers anchors).*

| Fase | Funcionalidade Plataforma |
|------|---------------------------|
| **1. Idea → Perfil** | Wizard: "O que produz?" → sugere código HS + certificações + mercados-alvo + buyers reais |
| **2. Validação** | "Teste de mercado": publica "Procuro comprador" → mede interesse real (vistas, matches, chats) antes de investir |
| **3. Preparação** | Checklist personalizado por país-alvo + conexão com despachante/lab/banco parceiro (preço negociado plataforma) |
| **4. Primeira Venda** | Match com *buyer anchor* (grande importador com MoU plataforma) → deal pilotado com suporte total |
| **5. Escala** | Rating obtido → acesso a financiamento (parceiro banco usa Digital Twin + histórico) → novos mercados |

### B8. **Trade Language & Cultural Bridge**
> *Remove barreiras linguísticas/culturais que matam deals africano-africanos.*

| Funcionalidade | Inovação |
|----------------|----------|
| **Tradução Jurídica/Comercial** | Não Google Translate — modelo afinado para Incoterms, cláusulas contratuais, terminologia aduaneira (PT/EN/FR/AR/SW) |
| **Cultural Context Cards** | "Negociar com empresa Gana: hierarquia forte, relação pessoal primeiro, evite confronto direto, chá antes de negócio" |
| **Legal Template Localizado** | Contrato distribuição Quénia (lei Kenyan) vs. Moçambique (lei Moçambicana) — cláusulas certas por jurisdição |
| **Timezone & Holiday Calendar** | Calendário partilhado no chat: feriados nacionais, ramadão, feiras, greves portuárias — evita prazos impossíveis |

### B9. **ESG & Impact Tracking Nativo**
> *Cada deal gera dados de impacto — vendível a investidores/DFIs/compradores ESG.*

| Métrica Automática | Fonte |
|--------------------|-------|
| **Empregos criados/mantidos** | Volume deal × coeficiente sectorial (ILO) |
| **Mulheres/jovens na cadeia** | % propriedade/gestão empresa + certificação Gender-Equitable |
| **Carbon footprint trade** | Modo transporte × distância × peso × fator emissão (GLEC Framework) |
| **Renda rural** | Compras a pequenos produtores (via certificação Fair Trade / dados cooperativas) |
| **Formalização** | Empresas que passam de informal → verificada Nível 3+ na plataforma |

### B10. **Plataforma como "Public Good" — Open Data & APIs**
> *Parte dos dados (agregados, anonimizados) abertos → atrai investigadores, governos, DFIs, media → legitimidade + network effects.*

| Asset Aberto | Valor |
|--------------|-------|
| **AfCFTA Tariff Finder** | "Qual tarifa milho Moç→Quénia?" → 0% (AfCFTA) vs. 10% (MFN) — embeddable widget |
| **Corredor Cost Index** | Custo médio $/ton/km por corredor — actualizado mensalmente — API pública |
| **SME Trade Readiness Index** | Por país: % empresas verificação Nível 3+, % com certificação exportação, % com acesso financiamento |
| **Trade Flow Visualization** | Mapa animado fluxos reais (anonimizados) — "Veja o comércio africano a acontecer agora" |

---

## C. FUNCIONALIDADES POR PERFIL DE UTILIZADOR (PERSONAS)

| Persona | Top 5 Funcionalidades Críticas |
|---------|--------------------------------|
| **Exportador PME (Maputo, caju)** | Opportunity Feed, Match Score, Proposta PDF, Logística Agregada, Escrow |
| **Importador Grande (Nairobi, agro)** | Directório Fornecedores, Match Reverso, Due Diligence Automatizada, Data Room, Rating |
| **Investidor VC (Joburg, fintech)** | Deal Flow Filtrado, Intelligence Dashboard, Data Room, Co-invest Network, Portfolio Tracking |
| **Freelancer/Consultor (Acra, trade finance)** | Perfil Serviço, Match Projetos, Proposta Estruturada, Pagamento Garantido, Rating |
| **Banco/DFI (Maputo, trade finance)** | Pipeline Qualificado, Digital Twin Credit Score, KYC Reutilizável, Monitoring Portfolio, Relatórios Regulatórios |
| **Governo/Regulador (Moçambique)** | Trade Stats Real-time, AfCFTA Compliance Monitoring, SME Formalization Tracking, Tax Base Expansion |
| **Câmara Comércio (Quénia)** | Member Directory, Trade Mission Matchmaking, Event ROI Tracking, Policy Advocacy Data |

---

## D. PRIORIZAÇÃO SUGERIDA (RICE: Reach × Impact × Confidence / Effort)

| Funcionalidade | R | I | C | E | Score | Fase |
|----------------|---|---|---|---|-------|------|
| Perfil Empresarial + Verificação | 10 | 10 | 10 | 3 | **333** | 1 |
| Opportunity Feed + Match Score v1 | 10 | 10 | 9 | 4 | **225** | 1 |
| Listagens Tipadas + Directório SEO | 9 | 9 | 9 | 3 | **243** | 1 |
| Chat Negociação + Proposta PDF | 10 | 10 | 10 | 4 | **250** | 2 |
| NDA + Data Room | 8 | 9 | 8 | 5 | **115** | 2 |
| Rating Bilateral + Reputação Portátil | 9 | 10 | 9 | 4 | **203** | 2 |
| Digest Matinal (Email/WhatsApp) | 10 | 8 | 10 | 2 | **400** | 1 |
| Intelligence Dashboard (País/Setor) | 7 | 9 | 7 | 6 | **74** | 3 |
| Corredor Logístico Virtual | 6 | 10 | 6 | 8 | **45** | 4 |
| Autonomous Trade Agent (IA) | 8 | 10 | 5 | 7 | **57** | 4 |
| Business Digital Twin | 7 | 10 | 6 | 7 | **60** | 4 |
| Trade Finance Marketplace (APIs) | 6 | 10 | 5 | 8 | **38** | 5 |
| Verifiable Credentials (VC) | 4 | 9 | 4 | 9 | **16** | 6 |
| Data Co-op Intelligence | 5 | 9 | 5 | 7 | **32** | 5 |
| ESG Impact Tracking | 6 | 8 | 7 | 6 | **56** | 4 |
| Trade Language Bridge | 5 | 7 | 6 | 5 | **42** | 4 |

---

## E. CHECKLIST TÉCNICO POR FUNCIONALIDADE (PARA DEV)

### Para cada feature, definir:
- [ ] **Schema DB** (tabelas, índices, RLS policies, triggers)
- [ ] **API/Edge Function** (endpoints, validação, rate limit, auth)
- [ ] **UI/UX** (componentes, estados, responsivo, acessibilidade, dark mode)
- [ ] **Testes** (unit, integration, e2e — vitest + Playwright)
- [ ] **Observabilidade** (logs estruturados, métricas Prometheus, alertas)
- [ ] **Documentação** (OpenAPI spec, runbook, changelog)
- [ ] **Feature Flag** (launch darkly / custom — rollout gradual)
- [ ] **Rollback Plan** (migração reversível, compatibilidade verso anterior)

---

## F. PRÓXIMO PASSO IMEDIATO

**Escolhe 3 funcionalidades "Revolucionárias" para prototipar na Semana 2–3 (além do baseline):**

1. **Business Digital Twin (MVP: Capacity Profile + Simulation Engine simples)**
2. **Autonomous Trade Agent (MVP: Scouting Contínuo + Alertas >85% Match)**
3. **Trade Finance Marketplace (MVP: Agregar 2 APIs — Flutterwave pagamentos + 1 banco factoring)**

Ou **sugere as tuas 3** — eu implemento.

---

*Fim do catálogo. 150+ funcionalidades mapeadas. Pronto para executar.*