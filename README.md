# Controle de Investimentos — FIIs

App Next.js + Supabase para acompanhar carteira de fundos imobiliários: cotação atual (Yahoo Finance), preço médio, quantidade, P&L e dividendos.

## Setup

1. Copie `.env.example` para `.env.local` e preencha:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (ou `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
   - `NEXT_PUBLIC_SITE_URL` (ex.: `http://localhost:3000`)
2. No Supabase SQL Editor, execute `supabase/schema.sql`.
3. Em Authentication, desative Confirm email se quiser testar local sem e-mail.
4. Rode:

```bash
npm install
npm run dev
```

No Windows, `npm run dev` já carrega os certificados do sistema (mesmo fix do pré-natal) para evitar `fetch failed` no Supabase.

Abra [http://localhost:3000](http://localhost:3000).

## Fluxos

- **Carteira**: lista FIIs com preço atual, custo, mercado, P&L e dividendos.
- **CRUD**: adicionar/editar/remover posição (ticker, médio, qtd, div./cota, acumulado).
- **Atualizar cotações**: consulta o Yahoo Finance, um FII por vez, via `/api/quotes`.
- **Fechar mês**: grava snapshot em `dividend_months`, soma no acumulado e zera o rendimento/cota do mês.

  
  
