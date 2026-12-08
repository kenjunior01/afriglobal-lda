# Roadmap — AfriGlobal Connect (Referência de Intercâmbio em África)

> Plano em vigor desde 08/12/2026. Detalhe completo e justificações em **PLANO_REFERENCIA_AFRICA.md**.
> Estratégia: **produto pan-africano desde o dia 1 (registo aberto aos 54 países)**, **corredores como foco comercial**, **compradores âncora antes de massa**, **confiança como produto**, **logística integrada no fluxo do negócio**, **PAPSS como trilho de pagamentos**, **gates de métricas antes de expandir**.

## Fase 0 — Segurança e fundação (Semanas 1–2)

- [x] Remover `.env` com chaves reais do repositório público; atualizar `.gitignore`
- [ ] **Rodar todas as chaves expostas** (Supabase anon/service, NVIDIA, Groq, WhatsApp) — urgente
- [ ] Aplicar a migration `supabase/migrations/20261208090000_*.sql` (schema `connect_*`: países, setores, empresas, oportunidades, negócios, ratings, matches + Match Score v1 + RLS)
- [ ] Aplicar a migration `20261208120000_pan_african_upgrade.sql` — 54 países, 4 tipos de empresa, módulo logístico completo, tax_id genérico, Match Score v2
- [ ] Implementar o registo pan-africano conforme **REGISTO_PAN_AFRICANO.md** (tipo de empresa → país → etiqueta fiscal dinâmica → módulo do tipo)
- [ ] Validar RLS com 2 contas reais de teste (empresa compradora + vendedora)
- [ ] Ativar CI no GitHub (lint + testes) e backup mensal do Supabase (pg_dump fora do vendor)
- [ ] Perfil Empresarial guiado conforme **REGISTO_PAN_AFRICANO.md** (4 tipos de empresa, tax_id genérico, verificação 4 níveis com trilha auditável) + página pública SEO `/company/{slug}`

## Fase 1 — Corredor 1: Moçambique ↔ África do Sul (Meses 1–6)

- [ ] **Registo aberto aos 54 países africanos desde o dia 1** (4 tipos de empresa) — o corredor 1 é o foco comercial e de marketing, nunca o limite do produto
- [ ] **Módulo Logística**: perfis de transportistas (frota, modos, países/portos/fronteiras, licenças) + feed de pedidos de logística + cotações + matching dedicado (tabelas `connect_logistics_*`)
- [ ] Listar 20 compradores âncora (importadores agro/manufatura ZA+MZ) com contactos reais
- [ ] MoU com CTA (canal oficial de onboarding) + 1 banco MZ e 1 banco ZA (co-branding)
- [ ] Listagens tipadas (comprar/vender/parceria/investimento/serviço) com filtros por corredor, HS code e verificação mínima
- [ ] Chat de negociação por oportunidade (reutiliza chat atómico) + proposta estruturada em PDF
- [ ] Rating bilateral pós-deal com tags (comunicação, qualidade, prazo, pagamento, documentação)
- [ ] Digest matinal WhatsApp/email: 3 matches + 1 alerta regulatório + 1 insight de corredor
- [ ] Gate G1 (Mês 3): ≥250 empresas verificadas N3+; matches→chat ≥35%
- [ ] Gate G2 (Mês 6): ≥500 empresas (300 MZ + 200 ZA); ≥30 transportistas com perfil activo no corredor 1; ≥20 deals/mês documentados; chat→deal ≥10%

## Fase 2 — Confiança, receita e pagamentos (Meses 4–9)

- [ ] Reputação portátil (página/PDF exportável: deals, ratings, tempo de resposta, países)
- [ ] Disputas com mediação de câmaras (SLA 14 dias) + registo transparente no perfil
- [ ] Seguro de crédito comercial via seguradora parceira cotado no fluxo do deal
- [ ] Adjudicação de transportista dentro do deal (pedidos + cotações de logística ligadas ao negócio; meta: ≥30% dos deals com logística na plataforma)
- [ ] Pacote Comprador Âncora pago (US$300–500/mês) + onboarding assistido pago (US$30–100/empresa)
- [ ] Teste A/B de preço Professional em moeda local (MZN/ZAR) vs USD — só após G2
- [ ] Integração PAPSS no corredor 1 (liquidação bancária em moeda local) + PSP (M-Pesa/e-Mola/Flutterwave) para tickets pequenos
- [ ] Escrow opcional via parceiro de custódia; taxa de transação 1–2% só quando tocar no dinheiro
- [ ] AfCFTA Tariff Finder (widget público produto × par de países)

## Fase 3 — Onda 2: EAC e Enterprise (Meses 10–15)

- [ ] Lançamento EAC: MoU KNCCI + Equity Bank; onboarding assistido Nairobi; +1.500 empresas
- [ ] Gate G3 (Mês 12): ≥2.000 empresas em 2 ondas; GMV documentado ≥US$5M; NPS ≥50
- [ ] Tier Enterprise (multi-utilizador, data room, API v0, gestor dedicado)
- [ ] Intelligence v1: alertas regulatórios curados por parceiros + dashboards país/setor (só dados próprios)
- [ ] IA: scouting contínuo por HS code (licitações/feiras/notícias) + tradução PT/EN/FR no chat
- [ ] Índice trimestral público "Comércio Intra-Africano por Corredor" (dados agregados anónimos)

## Fase 4 — Onda 3: ECOWAS e escala (Meses 16–24)

- [ ] ECOWAS: Gana ↔ Nigéria ↔ Costa do Marfim (GEPA, GCB) + SADC extra (Zâmbia, Malawi, Angola)
- [ ] Escrow completo + trade finance de parceiro bancário (factoring/LC) no fluxo do deal
- [ ] Programa "Primeiro Negócio África" (incubação embutida) em 2 hubs por região
- [ ] Presença IATF (feira Afreximbank) — digitalizar contacts da feira na plataforma
- [ ] Meta 24 meses: 10.000+ empresas verificadas, US$50M+ GMV documentado, ARR ≥US$500k, 15+ MoUs institucionais
- [ ] Preparar seed/Série A (tese: dados transacionais + reputação portátil + 3 corredores provados)

## Backlog adiado (não construir antes da Fase 4)

- [ ] Digital twin completo e simulação de negócios
- [ ] Agente autónomo de negociação (só scouting/assistente até lá)
- [ ] Credenciais verificáveis W3C / blockchain de reputação
- [ ] Data co-op de intelligence coletiva
- [ ] Corredor-OS completo (documentação unificada multi-transportador)
- [ ] SSO SAML, marketplace de seguros multi-API

## Pendências operacionais herdadas (app logístico Afri Global)

- [ ] Ligar o WhatsApp Business oficial +258 84 881 0004 (requer configuração Meta do número oficial)
- [ ] Validar previsão, aviso e feedback com encomenda real de shopper/Mercado (sem perfis fictícios)
- [ ] Validar conversa por contacto entre duas contas e proposta de vendedor verificado
- [ ] Validar confirmação GPS real com encomenda real
- [ ] Validar gráficos e operações reais de vendedor e motorista
- [ ] Avisos privados de email — envio aguarda email da equipa
- [ ] Concluir login com palavra-passe/consentimento nos quatro fornecedores (testes pessoais)
- [ ] Traduzir restantes páginas (calculadora, empresas, carga perigosa)
- [ ] Dados reais da empresa (WhatsApp, NUIT, licença, horários)
- [ ] Disputas no painel com reembolso; pagamentos online
- [ ] Rastreio de compras com fotos/peso da inspeção + SMS
- [ ] Facebook/Instagram ads — ligação por concluir
- [ ] Plano para atrair mais visitantes (pedido 15/10/2026)
