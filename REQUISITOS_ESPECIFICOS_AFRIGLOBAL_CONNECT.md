# AFRIGLOBAL CONNECT — REQUISITOS ESPECÍFICOS DE PAGAMENTO, PAÍSES, ADMIN & DESIGN
## Com base no feedback do utilizador

---

## 1. MODELO DE PAGAMENTO — "PLATAFORMA NÃO TOCA NO DINHEIRO DOS DEALS"

### 1.1 Princípio Fundamental
| O que a plataforma FAZ | O que a plataforma NÃO FAZ |
|------------------------|----------------------------|
| ✅ Cobra **subscrição** (Pro $29/mês, Ent $299/mês, Intelligence $99/mês) via gateway próprio (Stripe/Flutterwave/Paddle) | ❌ **Não** processa pagamentos entre comprador-vendedor |
| ✅ Fornece ferramentas seguras para **comprovação e confirmação** de pagamentos negociados no chat | ❌ **Não** faz escrow, não segura fundos, não liquida transações comerciais |
| ✅ Regista **evidência** de pagamento (comprovativo + confirmação) para reputação e dispute resolution | ❌ **Não** garante pagamento, não media chargebacks, não faz KYC do dinheiro |

### 1.2 Fluxo de Pagamento Entre Utilizadores (Negociado no Chat)
```
1. NEGOCIAÇÃO NO CHAT
   ├── Comprador e vendedor acordam: valor, moeda, método (transferência, M-Pesa, SWIFT, etc.), prazo
   ├── Termos ficam no histórico do chat (imutável, timestamped)
   └── Plataforma NÃO participa — só fornece o canal seguro

2. COMPROVATIVO DE PAGAMENTO (Enviado por quem PAGA)
   ├── Botão "Anexar Comprovativo" no chat (contexto: deal ID, valor, moeda, data)
   ├── Tipos aceites: PDF, imagem (JPG/PNG), screenshot bancário, comprovativo M-Pesa/e-Mola, SWIFT MT103
   ├── Validação automática básica: OCR extrai valor, data, remetente, destinatário, referência
   ├── Marca de água automática: "AfriGlobal Connect — Comprovativo Deal #XYZ — Não reutilizável"
   ├── Armazenamento encriptado (AES-256) + assinatura digital da plataforma (hash + timestamp)
   └── Notificação automática ao destinatário: "Comprovativo recebido — por favor confirme"

3. CONFIRMAÇÃO DE RECEPÇÃO (Feita por quem RECEBE)
   ├── Botão "Confirmar Receção" — abre modal com detalhes do comprovativo
   ├── Checklist: "Valor confere?" | "Moeda confere?" | "Conta destinatário confere?" | "Referência confere?"
   ├── Opções: ✅ Confirmar | ❌ Recusar (com motivo: valor errado, conta errada, não recebido, outro)
   ├── Se confirmar: regista timestamp + assinatura digital + atualiza status do deal para "Pagamento Confirmado"
   ├── Se recusar: notifica pagador + abre thread de disputa no chat (mediado se ambos quiserem)
   └── Ambos os lados podem exportar PDF "Comprovativo + Confirmação" para contabilidade/legal

4. REGISTO PARA REPUTAÇÃO (Automático, Anonimizado se Deal Privado)
   ├── Pagador: "Pagou X deals no prazo" / "Tempo médio pagamento: Y dias"
   ├── Recebedor: "Confirmou X pagamentos" / "Taxa disputa: Z%"
   ├── Visível no perfil público (agregado, sem identificar contrapartes específicas salvo consentimento)
   └── Usado no Match Score: histórico de pagamento pontual = boost de confiança
```

### 1.3 Segurança & Anti-Fraude (Sem Envolver Plataforma no Dinheiro)
| Medida | Implementação |
|--------|---------------|
| **Verificação de Identidade Obrigatória** | Só utilizadores verificação Nível 3+ (BI/NUIT/selfie + liveness) podem enviar/confirmar comprovativos |
| **OCR + Validação Cruzada** | Extrai: valor, data, IBAN/conta, nome remetente/destinatário, referência → compara com dados do deal no chat |
| **Detecção Duplicados/Reutilização** | Hash perceptual da imagem + hash do PDF → bloqueia se já usado noutro deal |
| **Marca de Água Dinâmica** | Deal ID + timestamp + "Não reutilizável" — impede print-screen reuse |
| **Auditoria Imutável** | Log append-only: quem enviou, quando, hash ficheiro, quem confirmou, quando, IP, device fingerprint |
| **Dispute Resolution Integrado** | Se recusar confirmação → thread dedicada + mediador opcional (câmara comércio parceiro) + evidência exportável |
| **Rate Limiting** | Max 5 comprovativos/hora/utilizador — previne spam/flood |
| **Relatório Suspeita** | Botão "Reportar Fraude" → equipa moderação recebe alerta + evidência completa → pode suspender conta |

### 1.4 Subscrição da Plataforma (Único Pagamento Processado Pela Plataforma)
| Tier | Preço | Gateway | Ciclo |
|------|-------|---------|-------|
| Professional | $29/mês | Stripe (global) + Flutterwave (África) + M-Pesa/e-Mola (Moç) | Mensal/Anual (-20%) |
| Enterprise | $299/mês | Same + fatura manual/PO para grandes contas | Mensal/Anual (-15%) |
| Intelligence Add-on | $99/mês | Same | Mensal |
| **Pagamento Falhado** | Retry 3x (dia 1, 3, 7) → downgrade para Free → dados preservados 90 dias | | |

---

## 2. SELEÇÃO DE PAÍSES — "INTELIGENTE POR DEFECTO, FLEXÍVEL QUANDO NECESSÁRIO"

### 2.1 Lógica de Seleção
| Contexto | Comportamento |
|----------|---------------|
| **Onboarding Empresa** | Deteta país por IP/telefone → sugere + permite alterar → valida NUIT/BI formato do país |
| **Criar Listagem (Procuro/Ofereço)** | Por defeito: país da empresa + "Todos os países AfCFTA" → utilizador pode restringir (ex: "Só SADC", "Só EAC", "Só Lusófonos") |
| **Feed de Oportunidades** | Por defeito: países onde a empresa opera (perfil) + corredores logísticos ativos → filtro avançado: "Países: [multi-select com busca]" |
| **Matchmaking** | Algoritmo considera: país da empresa, países-alvo declarados, corredores logísticos viáveis, AfCFTA tariff schedule |
| **Intelligence Dashboard** | Por defeito: país da empresa + top 5 parceiros comerciais → utilizador personaliza "Os meus países" (máx 10) |
| **Admin/Configuração** | Super-admin define: países ativos na plataforma, corredores prioritários, moedas suportadas por país |

### 2.2 Dados por País (Mantidos pela Plataforma, Atualizados Trimestralmente)
```json
{
  "country": "MZ",
  "name": "Moçambique",
  "currency": "MZN",
  "languages": ["pt"],
  "trade_blocs": ["SADC", "AfCFTA", "CPLP"],
  "ports": ["Maputo", "Beira", "Nacala", "Pemba"],
  "nuits_format": "^\\d{9}$",
  "certifications_common": ["HACCP", "GlobalGAP", "ISO 9001"],
  "payment_methods": ["M-Pesa", "e-Mola", "SWIFT", "Transferência Bancária"],
  "logistics_corridors": ["Maputo-Joburg", "Beira-Harare", "Nacala-Lilongwe"],
  "regulatory_contacts": {"customs": "...", "phytosanitary": "...", "investment": "..."},
  "afcfta_status": "Ratificado",
  "timezone": "Africa/Maputo"
}
```

### 2.3 "Escolhe a Melhor Opção" — Lógica Automática
- **Para novo utilizador**: País = IP/telefone → se ambíguo, pede confirmação
- **Para listagem**: Se empresa só opera em 1 país → esse; se multi-país → "Todos AfCFTA" com sugestão de top 3 por volume histórico
- **Para feed**: Países onde a empresa tem verificação Nível 3+ + top 5 corredores por match score
- **Para admin**: País ativo = tem ≥10 empresas verificadas Nível 3+ + parceiro logístico/pagamento local

---

## 3. PAINEL DE ADMIN — "EXCELENTE EM TODOS OS SENTIDOS"

### 3.1 Princípios de Design
| Princípio | Aplicação |
|-----------|-----------|
| **Clareza Acima de Tudo** | Métricas críticas sempre visíveis (above the fold), zero clutter, tipografia hierárquica |
| **Ação Imediata** | Cada widget tem ação primária óbvia (ex: "Utilizador suspenso" → botão "Reativar" / "Investigar") |
| **Contexto Rico** | Drill-down em 1 clique: métrica → lista → detalhe → ação — sem perder contexto |
| **Tempo Real** | WebSockets para métricas vivas (utilizadores online, deals em negociação, alertas fraude) |
| **Personalizável** | Admin arrasta/dropa widgets, define refresh rate, salva layouts por papel (Growth, Ops, Risk, Finance) |
| **Acessibilidade** | WCAG 2.1 AA, dark/light nativo, motion-reduced, keyboard-only, screen reader tested |
| **Mobile-First** | Funciona perfeitamente em 390px — admin em trânsito vê essencial |

### 3.2 Layout Geral (Grid Responsivo)
```
┌─────────────────────────────────────────────────────────────────────────────┐
│  HEADER FIXO: Logo | Busca Global (utilizador, empresa, deal, país) | Notificações | Perfil Admin  │
├──────────────┬──────────────────────────────────────────────────────────────┤
│  SIDEBAR     │  MAIN CONTENT (Grid 12-col, gap 16px, padding 24px)         │
│  (Collapsible)│                                                             │
│  - Dashboard │  ROW 1: KPI CARDS (4-6 col each) — métricas críticas        │
│  - Utiliz.   │  ROW 2: CHARTS PRINCIPAIS (6-12 col) — tendências          │
│  - Empresas  │  ROW 3: TABELAS OPERACIONAIS (12 col) — listas acionáveis   │
│  - Deals     │  ROW 4: MAPAS / HEATMAPS (6-12 col) — geo intelligence     │
│  - Finance   │  ROW 5: ALERTAS / LOGS (12 col) — tempo real               │
│  - Config    │                                                             │
│  - Auditoria │                                                             │
└──────────────┴──────────────────────────────────────────────────────────────┘
```

### 3.3 Widgets Obrigatórios (Por Categoria)

#### A. KPI Cards (Row 1 — Sempre Visíveis, 4–6 col cada)
| Widget | Métricas | Ação Primária | Refresh |
|--------|----------|---------------|---------|
| **Saúde da Plataforma** | Utilizadores ativos 24h, Empresas verificadas, Deals em negociação, Taxa conversão chat→deal | "Ver detalhes" → drill-down | 30s |
| **Crescimento** | Novas empresas/semana, Novos utilizadores/semana, Churn rate, NPS médio | "Exportar relatório" | 1h |
| **Receita Subscrições** | MRR, ARR, Novas assinaturas, Upgrades/downgrades, Cancelamentos, LTV/CAC | "Ver pipeline" | 1h |
| **Matchmaking** | Matches gerados, Taxa match→chat, Taxa chat→deal, Match Score médio | "Ajustar algoritmo" | 15m |
| **Segurança/Fraude** | Alertas ativos, Contas suspeitas, Disputas abertas, KYC pendentes | "Investigar" → lista priorizada | 1m |
| **Infraestrutura** | API latency p95, Error rate, Edge function invocations, DB connections, Cache hit rate | "Ver logs" | 30s |

#### B. Charts Principais (Row 2 — 6–12 col)
| Widget | Tipo | Dados | Interação |
|--------|------|-------|-----------|
| **Funil Aquisição** | Funnel chart | Visitantes → Registo → Verificação → 1ª Listagem → 1º Chat → 1º Deal | Clique etapa → lista utilizadores nessa etapa |
| **Cohort Retention** | Heatmap matrix | Cohort semana/mês × % ativo semana 1, 2, 4, 12 | Hover → detalhe + "Enviar reativação" |
| **Volume por País** | Choropleth map | Empresas verificadas, Deals fechados, Volume USD (log scale) | Clique país → drill-down país |
| **Match Score Distribution** | Histograma | % matches por faixa score (0–20, 20–40, ..., 80–100) | Slider threshold → simula impacto |
| **Receita por Tier** | Stacked area | Free, Pro, Ent, Intelligence — MRR ao longo do tempo | Toggle tier → isola |
| **Tempo Resposta Chat** | Box plot | P50, P90, P99 por papel (comprador, vendedor, investidor) | Alerta se P90 > 2h |

#### C. Tabelas Operacionais (Row 3 — 12 col, Server-side Pagination + Filtros + Export CSV/Excel)
| Tabela | Colunas-Chave | Filtros | Ações por Linha |
|--------|---------------|---------|-----------------|
| **Utilizadores** | Nome, Email, País, Papel, Verificação, Último login, Status, Plano | País, Papel, Verificação, Plano, Status, Data registo | Ver perfil, Impersonar (auditado), Suspender, Editar plano, Enviar email |
| **Empresas** | Nome, País, Setor, Verificação, Utilizadores, Listagens ativas, Deals fechados, Rating | País, Setor, Verificação, Listagens >0, Deals >0 | Ver perfil, Ver deal history, Auditar verificação, Marcar destaque |
| **Deals/Conversas** | ID, Tipo, Comprador, Vendedor, Valor, Moeda, Status, Match Score, Última msg, Dias parado | Tipo, Status, País, Valor range, Match Score, Dias parado | Ver chat, Ver comprovativos, Mediar disputa, Exportar evidência |
| **Subscrições** | Empresa, Tier, Ciclo, Próximo pagamento, Método, Status, MRR contribuição | Tier, Status, Método, País, Próximo pag <7d | Ver fatura, Cancelar, Upgrade/downgrade, Pausar, Reativar |
| **Alertas Fraude** | Tipo, Severidade, Utilizador/Empresa, Descrição, Evidência, Status, Atribuído a, Criado em | Tipo, Severidade, Status, Atribuído | Investigar, Marcar falso positivo, Escalar, Suspender conta, Fechar |
| **KYC Pendentes** | Empresa, País, Nível alvo, Documentos submetidos, Dias pendente, Revisor | País, Nível, Dias >3, Revisor | Aprovar, Recusar (motivo), Pedir mais docs, Atribuir a mim |

#### D. Mapas & Heatmaps (Row 4 — 6–12 col)
| Widget | Descrição | Camadas |
|--------|-----------|---------|
| **Mapa Empresas Verificadas** | Pontos clusterizados (cor = verificação, tamanho = deals) | Verificação, Setor, País, Última atividade |
| **Corredores Comerciais** | Linhas entre países (espessura = volume deals, cor = taxa conversão) | Top 10, Top 50, Todos, Filtrar por setor |
| **Heatmap Oportunidades** | Grade hexagonal: onde há mais "Procuro" vs "Ofereço" por setor | Procuro, Ofereço, Gap (procuro > ofereço) |
| **Logística Tracking** | Rotas ativas (se plataforma agrega tracking) — tempo real | Atrasadas, No prazo, Entregues hoje |

#### E. Alertas & Logs Tempo Real (Row 5 — 12 col, WebSocket)
| Widget | Fonte | Ação |
|--------|-------|------|
| **Feed Atividade Crítica** | Novas verificações Nível 4, Deals >$100k, Novas subscrições Ent, Alertas fraude alta severidade | Clique → detalhe + ação |
| **System Health** | Edge function errors, DB slow queries, API rate limits hit, Cache misses | Link → logs estruturados (Grafana/Loki) |
| **Audit Log Recente** | Ações admin (impersonate, suspend, plan change, config change) — imutável | Filtro: admin, ação, alvo, data |
| **Webhook Failures** | Stripe, Flutterwave, WhatsApp, Email, Partner APIs — retry queue status | Retry manual, Ver payload, Desativar temporariamente |

---

### 3.4 Design System do Admin (Consistente com Plataforma, Mas "Denso")
| Elemento | Especificação |
|----------|---------------|
| **Cores** | Semânticas: Success (#059669), Warning (#D97706), Error (#DC2626), Info (#2563EB), Background (slate 50/900), Surface (white/800), Border (slate 200/700) |
| **Tipografia** | Inter / IBM Plex Sans — Heading 1: 28px/700, Heading 2: 22px/600, Body: 14px/400, Mono: 12px (JetBrains Mono) |
| **Espaçamento** | Scale 4px: xs=4, sm=8, md=16, lg=24, xl=32, 2xl=48 — grid 8px baseline |
| **Componentes** | shadcn/ui base + custom: DataTable (TanStack Table), Charts (Recharts + custom), Map (MapLibre GL), Forms (React Hook Form + Zod) |
| **Dark Mode** | Class-based (next-themes) — persistido por admin — respeita `prefers-reduced-motion` |
| **Animações** | Framer Motion — entrada: fade+slide 150ms, hover: scale 1.02, loading: skeleton shimmer — desligável |
| **Tabelas** | Sticky header, column resize, row selection, inline edit (status, prioridade), virtualização 10k+ rows |
| **Filtros** | Sidebar colapsável + "Quick filters" chips no topo — URL sync (shareable link com filtros) |
| **Export** | CSV (raw), Excel (formatado + abas), PDF (relatório executivo) — agendável (cron) |
| **Notificações** | Toast (sonner) + Bell dropdown (tempo real) + Email digest (configurável por admin) |

---

### 3.5 Papéis de Admin & Permissões (RBAC)
| Papel | Permissões | Widgets Visíveis |
|-------|------------|------------------|
| **Super Admin** | Tudo + gestão admins + config plataforma + auditoria completa | Todos |
| **Growth Lead** | Utilizadores, Empresas, Deals, Subscrições, Métricas crescimento, Matchmaking | KPIs, Funil, Cohort, Utilizadores, Empresas, Deals, Match Score |
| **Operations** | Empresas, Deals, KYC, Alertas fraude, Disputas, Logística | Empresas, Deals, KYC, Alertas, Disputas, Corredores |
| **Risk/Compliance** | KYC, Alertas fraude, Disputas, Auditorias, Sanctions screening | KYC, Alertas, Disputas, Auditoria, Sanções |
| **Finance** | Subscrições, Faturas, Receita, Pagamentos falhados, MRR/ARR | Subscrições, Receita, Faturas, MRR |
| **Support** | Utilizadores (ver/editar básico), Empresas (ver), Deals (ver/mediar), Tickets | Utilizadores, Empresas, Deals, Tickets |
| **Country Lead** | Só dados do seu país (empresas, utilizadores, deals, KYC, alertas) | Versão filtrada por país de todos acima |

---

## 4. DESIGN GERAL DA PLATAFORMA — "COERENTE, ACESSÍVEL, AFRICANO"

### 4.1 Princípios Visuais
| Princípio | Aplicação |
|-----------|-----------|
| **Identidade Africana Sem Clichês** | Paleta inspirada em paisagens (terra, oceano, savana, pôr-do-sol) — não bandeiras/estereótipos |
| **Confiança Profissional** | Layout limpo, tipografia legível, hierarquia clara, zero clutter — transmite seriedade B2B |
| **Mobile-First Real** | 390px = breakpoint principal — touch targets 48px, navegação thumb-friendly, PWA install prompt |
| **Acessibilidade Nativa** | Contraste 4.5:1 mínimo, focus visible, ARIA labels, skip links, motion-reduced, RTL-ready (árabe) |
| **Performance Perceptível** | Skeleton loaders, progressive enhancement, images WebP/AVIF, code-splitting por rota, <3s TTI 3G |

### 4.2 Paleta de Cores (Tokens Semânticos)
```css
:root {
  /* Brand — inspirado em Moçambique + pan-africano */
  --brand-50:  #F0F9FF;   --brand-500: #0EA5E9;   --brand-900: #0C4A6E;
  --earth-50:  #FAFAF9;   --earth-500: #78716C;   --earth-900: #292524;
  --savanna-50:#FEFCE8;   --savanna-500:#EAB308;  --savanna-900:#713F12;
  --ocean-50:  #F0FDFA;   --ocean-500: #14B8A6;   --ocean-900: #134E4A;
  --sunset-50: #FFF7ED;   --sunset-500: #F97316;  --sunset-900: #7C2D12;

  /* Semantic — used everywhere */
  --color-bg: var(--earth-50);           --color-bg-dark: var(--earth-900);
  --color-surface: white;                --color-surface-dark: var(--earth-800);
  --color-border: var(--earth-200);      --color-border-dark: var(--earth-700);
  --color-text: var(--earth-900);        --color-text-dark: var(--earth-50);
  --color-text-muted: var(--earth-500);  --color-text-muted-dark: var(--earth-400);
  --color-primary: var(--brand-600);     --color-primary-dark: var(--brand-400);
  --color-success: var(--ocean-600);     --color-warning: var(--savanna-600);
  --color-error: var(--sunset-600);      --color-info: var(--brand-600);
}
```

### 4.3 Tipografia
| Uso | Fonte | Tamanhos (Desktop / Mobile) |
|-----|-------|----------------------------|
| **Display/Logo** | **IBM Plex Sans** (variable) | 48/36 → 32/28 |
| **Headings** | **Inter** (variable) | H1: 36/32, H2: 28/24, H3: 22/20, H4: 18/16 |
| **Body** | **Inter** | LG: 18/16, Base: 16/14, SM: 14/13, XS: 12/11 |
| **Mono/Data** | **JetBrains Mono** | 14/13 (tabelas, códigos, valores monetários) |
| **Line Height** | 1.5 (body), 1.2 (headings), 1.6 (reading) | |
| **Font Weight** | 400 (regular), 500 (medium), 600 (semibold), 700 (bold) | Variable font = 1 arquivo |

### 4.4 Componentes-Chave (shadcn/ui + Custom)
| Componente | Especificidade AfriGlobal |
|------------|---------------------------|
| **Button** | Variants: primary, secondary, outline, ghost, destructive, success — sizes: sm, md, lg, xl (touch) — loading state com spinner |
| **Card** | Elevated (shadow-sm), Outlined (border), Glass (backdrop-blur + border/10) — hover: shadow-md + translateY(-2px) |
| **Table** | Sticky header, row hover highlight, column resize, row selection, expandable row (detalhes), virtualização |
| **Select/MultiSelect** | Busca integrada, grupos (países por bloco comercial), chips selecionados, "Selecionar todos visíveis" |
| **DatePicker** | Range picker, presets (Última semana, Mês atual, Últimos 90d), timezone-aware (Maputo default) |
| **FileUpload** | Drag-drop, paste, camera (mobile), preview, validação tipo/tamanho, progresso, OCR auto-trigger |
| **Chat/Message** | Bolhas diferenciadas (enviado/recebido), anexos inline, comprovativo badge, ações rápidas (responder, encaminhar, reportar) |
| **Avatar** | Foto/Iniciais, badge verificação (Nível 1–4), status online/offline/ocupado, tooltip com nome completo |
| **Badge/Tag** | Semântico (success, warning, error, info, neutral) + tamanho (sm, md) + removível (para filtros) |
| **Toast/Sonner** | Top-right, stack max 3, auto-dismiss 5s (erro 10s), action button, persistente se crítico |
| **Modal/Drawer** | Mobile: drawer bottom-sheet (swipe down to close), Desktop: centered modal — focus trap, ESC close |
| **Navigation** | Desktop: sidebar colapsável + top bar; Mobile: bottom tab bar (5 max) + hamburger drawer |
| **Search** | Command palette (Cmd+K) — global: utilizadores, empresas, deals, oportunidades, docs, admin actions |

### 4.5 Páginas Principais — Wireframe Conceitual

#### Landing / Marketing (`/`)
```
┌────────────────────────────────────────────────────────────┐
│ NAV: Logo | Produtos | Intelligence | Preços | Entrar | Começar  │
├────────────────────────────────────────────────────────────┤
│ HERO: "A infraestrutura digital para negócios em África"    │
│      [Criar perfil gratuito] [Ver demo]                     │
├────────────────────────────────────────────────────────────┤
│ TRUST BAR: 1.300+ empresas | 5 países | $2.4M deals | 98% satisfação │
├────────────────────────────────────────────────────────────┤
│ HOW IT WORKS (3 passos): Perfil → Match → Deal             │
├────────────────────────────────────────────────────────────┤
│ INTELLIGENCE PREVIEW: Mapa calor oportunidades + "Ver mais" │
├────────────────────────────────────────────────────────────┤
│ TESTEMUNHOS: Exportador Maputo, Importador Nairobi, VC Joburg │
├────────────────────────────────────────────────────────────┤
│ FOOTER: Links, Legal, Redes, Newsletter, Idiomas            │
└────────────────────────────────────────────────────────────┘
```

#### Onboarding Empresa (`/onboarding`)
```
Step 1: Tipo de conta (Empresa / Investidor / Prestador Serviço / Freelancer)
Step 2: Dados básicos (Nome, País, Setor, Tamanho, Website, Contacto)
Step 3: Verificação (Nível 1: Email/Telefone → Nível 2: BI/NUIT/Licença → Nível 3: Selfie)
Step 4: Perfil comercial (Produtos/Serviços, Certificações, Capacidade, Mercados-alvo, Necessidades)
Step 5: Convite equipa (Opcional) → Plano (Free/Pro/Ent) → Dashboard
```
*Progress indicator topo, save & continue later, validação inline, ajuda contextual (ícone ?)*

#### Dashboard Utilizador (`/dashboard`)
```
┌────────────────────────────────────────────────────────────┐
│ TOP BAR: Busca global | Filtro país | Notificações | Perfil  │
├──────────────┬──────────────────────────────────────────────┤
│ SIDE NAV     │ CONTENT GRID                                  │
│ - Feed       │ ROW 1: KPI cards (Minhas oportunidades, Chats │
│ - Oportunid. │      ativos, Deals em curso, Rating)          │
│ - Marketplace│ ROW 2: Opportunity Feed (cards infinitos)     │
│ - Conversas  │ ROW 3: Quick actions (Nova listagem, Ver     │
│ - Intelligence│      matches, Intelligence, Convidar equipa)  │
│ - Config     │                                               │
└──────────────┴──────────────────────────────────────────────┘
```

#### Chat Negociação (`/chat/:dealId`)
```
┌────────────────────────────────────────────────────────────┐
│ HEADER: Deal ID | Tipo | Contraparte (avatar+verificação)  │
│         Status badge | Valor | Moeda | [Ações: PDF, NDA]    │
├────────────────────────────────────────────────────────────┤
│ MENSAGENS (virtualizado, mais recentes em baixo)           │
│ ├── [Ontem] 14:32  Eu: "Aceitamos FOB Maputo, 30 dias"     │
│ ├── [Ontem] 14:35  Contraparte: "Perfeito. Envio PI."      │
│ ├── [Hoje] 09:15  Sistema: "Comprovativo anexado por       │
│ │                contraparte — [Confirmar receção]"         │
│ └── [Hoje] 09:20  Eu: ✅ Confirmado — "Valor e conta OK"   │
├────────────────────────────────────────────────────────────┤
│ COMPOSER: [Anexar: Comprovativo | Documento | Imagem]      │
│           [Texto...] [Enviar] [IA: Resumir | Traduzir]     │
└────────────────────────────────────────────────────────────┘
```

#### Intelligence (`/intelligence`)
```
Tabs: Visão Geral | Países | Setores | Corredores | Financiamento | Alertas
Cada tab: Filtros topo → Grid charts (2 col desktop, 1 mobile) → Tabela detalhe expansível
```

---

### 4.6 Motion & Micro-interactions (Respeita `prefers-reduced-motion`)
| Elemento | Animação | Duração | Easing |
|----------|----------|---------|--------|
| Page transition | Fade + slide up | 200ms | ease-out |
| Card hover | Shadow ↑ + translateY(-2px) | 150ms | ease-out |
| Button press | Scale 0.98 | 100ms | ease-in |
| Toast enter | Slide right + fade | 300ms | ease-out |
| Skeleton shimmer | Left→right gradient | 1.5s | linear (loop) |
| Chart load | Bar grow / Line draw | 600ms | ease-out |
| Modal/Drawer | Fade + scale 0.95→1 / slide up | 200ms | ease-out |
| Tab switch | Cross-fade | 150ms | ease-in-out |

---

### 4.7 Internacionalização (i18n) — Estrutura Pronta
| Idioma | Código | Status | RTL | Fonte |
|--------|--------|--------|-----|-------|
| Português | pt | ✅ Completo | Não | Inter + Noto Sans |
| English | en | ✅ Completo | Não | Inter |
| Français | fr | 🔄 Planeado | Não | Inter + Noto Sans |
| Arabic | ar | 🔄 Planeado | **Sim** | Noto Sans Arabic |
| Kiswahili | sw | 🔄 Planeado | Não | Inter |

*Estrutura: `next-intl` / `i18next` — namespaces por feature — fallback automático → en → pt*

---

## 5. CHECKLIST DE ENTREGA (Definition of Done)

### Por Funcionalidade
- [ ] Schema DB + migração reversível + RLS policies testadas
- [ ] Edge Functions + OpenAPI spec + rate limits + error handling
- [ ] UI Components + Storybook stories + testes visuais (Chromatic)
- [ ] Testes: Unit (vitest) >80%, Integration (MSW) >70%, E2E (Playwright) critical paths
- [ ] Acessibilidade: axe-core 0 violations, keyboard navigation, screen reader (NVDA/VoiceOver)
- [ ] Performance: Lighthouse >90, bundle size <200KB gzipped (por rota), TTI <3s 3G
- [ ] Segurança: CSP, HSTS, X-Frame-Options, rate limit, input validation (Zod), secrets rotacionados
- [ ] Observabilidade: Logs estruturados (pino), métricas (Prometheus), traces (OpenTelemetry), alertas (Grafana)
- [ ] Documentação: README, ADR (decisões arquiteturais), runbook, changelog
- [ ] Feature Flag: Lançamento gradual (10% → 50% → 100%) + rollback <5min

### Por Release (Sprint)
- [ ] Smoke tests em staging + produção
- [ ] Migração DB executada + verificada (dry-run primeiro)
- [ ] Feature flags configuradas
- [ ] Comunicação utilizadores (changelog, email, in-app banner)
- [ ] Rollback plan validado
- [ ] Post-deploy monitoring 30min + incident response ready

---

## 6. PRÓXIMOS PASSOS IMEDIATOS (ESTA SEMANA)

| Ação | Responsável | Prazo |
|------|-------------|-------|
| **Inicializar monorepo + app `connect` + packages shared** | Eu (IA) | Hoje |
| **Schema multi-tenant (app_id, country_id, company_id, verification_level)** | Eu | Hoje |
| **Packages: ui, auth, chat, notifications, pdf, marketplace-core** | Eu | Dia 2 |
| **Onboarding Empresa (reutiliza verificação BI/NUIT/selfie)** | Eu | Dia 3 |
| **Opportunity Feed + Match Score v1 + Digest matinal** | Eu | Dia 4–5 |
| **Chat negociação + Comprovativo + Confirmação (fluxo completo)** | Eu | Dia 5–6 |
| **Admin Dashboard: KPI cards + Tabelas operacionais + RBAC** | Eu | Dia 6–7 |
| **Design System tokens + Componentes base (shadcn + custom)** | Eu | Paralelo |
| **Landing page + Auth flow + Deploy staging** | Eu | Dia 7 |

---

**Quer que eu comece AGORA com o monorepo + schema + packages base?** (Vou usar Turborepo, Vite, React, TypeScript, Tailwind, shadcn/ui, Supabase client, Vitest, Playwright.)

*Se sim, confirmo e começo a escrever código.*