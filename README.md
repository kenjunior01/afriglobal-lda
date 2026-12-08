# Afri Global Connect

Plataforma de intercâmbio entre empreendedores, empresas e indústrias africanas — o objetivo é ser a referência de comércio intra-africano (AfCFTA) com verificação empresarial, matching com IA, negociação na plataforma e pagamentos em moeda local (PAPSS).

**Live app (logística Afri Global)**: https://afriglobal-lda.lovable.app

## Documentação estratégica

- [PLANO_REFERENCIA_AFRICA.md](PLANO_REFERENCIA_AFRICA.md) — análise completa, benchmark competitivo, go-to-market por corredores, produto, receita, financiamento e plano 24 meses
- [roadmap.md](roadmap.md) — plano faseado em execução (Fase 0 → Fase 4) com gates de métricas
- [ESTUDO_AFRIGLOBAL_CONNECT.md](ESTUDO_AFRIGLOBAL_CONNECT.md) — estudo original
- [CATALOGO_FUNCIONALIDADES_AFRIGLOBAL_CONNECT.md](CATALOGO_FUNCIONALIDADES_AFRIGLOBAL_CONNECT.md) — catálogo de funcionalidades
- [REQUISITOS_ESPECIFICOS_AFRIGLOBAL_CONNECT.md](REQUISITOS_ESPECIFICOS_AFRIGLOBAL_CONNECT.md) — requisitos específicos

## Arquitetura

- **App actual (logística Moçambique)**: React + Vite + Tailwind + shadcn/ui, Supabase (auth, RLS, edge functions, realtime), PWA offline-first, PT/EN, IA (Nemotron + Groq), WhatsApp Business
- **Connect (novo)**: schema multi-tenant `connect_*` em `supabase/migrations/` — países/regiões, setores, empresas verificadas (4 níveis), oportunidades tipadas, negócios, ratings bilaterais, matches com Match Score v1 transparente (geografia 30%, setor 25%, necessidade 25%, tamanho 10%, reputação 10%)

## Segurança

- NUNCA commitar `.env` nem chaves. Usar `.env.example` como referência e rodar qualquer chave que já tenha sido exposta.

## Desenvolvimento

```sh
npm i
npm run dev
```

Projecto criado com [Lovable](https://lovable.dev) — continue a desenvolver no [editor Lovable](https://lovable.dev/projects/d7e55c5c-115f-4181-abd0-00f10157ed80).