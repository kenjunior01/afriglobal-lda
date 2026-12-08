# AfriGlobal Connect

**A praça de intercâmbio entre empreendedores, empresas e indústrias de toda a África.** Plataforma pan-africana (54 países, PT · EN · FR · AR na rota do produto) para comprar, vender, encontrar parceiros, contratar logística e fechar negócios entre empresas africanas — com verificação empresarial em 4 níveis, matching transparente e pagamentos em moeda local (PAPSS).

**Fundada em Moçambique. Construída para os 54 países africanos.** O corredor de lançamento (Moçambique ↔ África do Sul) é o foco comercial inicial — nunca o limite do produto.

**Live app (logística Afri Global)**: https://afriglobal-lda.lovable.app

## Novidades (08/12/2026) — identidade pan-africana + logística

- **Registo pan-africano**: aberto aos 54 países com 4 tipos de conta — Comercializadora, Indústria, **Logística** e Serviços → [REGISTO_PAN_AFRICANO.md](REGISTO_PAN_AFRICANO.md)
- **Módulo de logística**: transportistas, transitários e alfandegários registam frota, modos de transporte, países/portos/fronteiras servidos e licenças; empresas publicam pedidos de transporte e recebem cotações na plataforma
- **Identificação fiscal genérica**: fim do NUIT como campo único — cada país usa o seu número (CAC/TIN nigeriano, KRA PIN queniano, TPIN, NIF, RCCM, IFU…)
- **Match Score v2**: geografia por alcance (corredor / regional / África), bónus de mercados de exportação e matching logístico dedicado (cobertura 50%, serviços 20%, reputação 15%, credenciais 15%)

## Documentação estratégica

- [PLANO_REFERENCIA_AFRICA.md](PLANO_REFERENCIA_AFRICA.md) — análise completa, benchmark competitivo, go-to-market por corredores, produto, receita, financiamento e plano 24 meses
- [REGISTO_PAN_AFRICANO.md](REGISTO_PAN_AFRICANO.md) — especificação dos formulários de registo (4 tipos de empresa, campos por país, módulo logístico)
- [roadmap.md](roadmap.md) — plano faseado em execução (Fase 0 → Fase 4) com gates de métricas
- [ESTUDO_AFRIGLOBAL_CONNECT.md](ESTUDO_AFRIGLOBAL_CONNECT.md) — estudo original
- [CATALOGO_FUNCIONALIDADES_AFRIGLOBAL_CONNECT.md](CATALOGO_FUNCIONALIDADES_AFRIGLOBAL_CONNECT.md) — catálogo de funcionalidades
- [REQUISITOS_ESPECIFICOS_AFRIGLOBAL_CONNECT.md](REQUISITOS_ESPECIFICOS_AFRIGLOBAL_CONNECT.md) — requisitos específicos

## Arquitetura

- **App actual (logística Moçambique)**: React + Vite + Tailwind + shadcn/ui, Supabase (auth, RLS, edge functions, realtime), PWA offline-first, PT/EN, IA (Nemotron + Groq), WhatsApp Business
- **Connect (schema multi-tenant `connect_*` em `supabase/migrations/`)**:
  - `20261208090000` — núcleo: países, setores, empresas verificadas (4 níveis), oportunidades tipadas, negócios, ratings bilaterais, matches + RLS
  - `20261208120000` — upgrade pan-africano: **54 países** com região/moeda/comunidades económicas, **4 tipos de empresa**, perfis de logística, pedidos de transporte, cotações, eventos de verificação auditáveis + **Match Score v2** + RLS
- **Match Score v2 (funções SQL transparentes)**: comercial — geografia 30%, setor 25%, necessidade (HS codes) 25%, tamanho 10%, reputação 10%; logístico — cobertura 50%, serviços 20%, reputação 15%, credenciais 15%

## Segurança

- NUNCA commitar `.env` nem chaves. Usar `.env.example` como referência e rodar qualquer chave que já tenha sido exposta.

## Desenvolvimento

```sh
npm i
npm run dev
```

Projecto criado com [Lovable](https://lovable.dev) — continue a desenvolver no [editor Lovable](https://lovable.dev/projects/d7e55c5c-115f-4181-abd0-00f10157ed80).
