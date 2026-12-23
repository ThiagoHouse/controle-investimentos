import { createHolding } from "@/app/actions/holdings";
import { CloseMonthButton } from "@/components/close-month-button";
import { HoldingForm } from "@/components/holding-form";
import { PortfolioTable } from "@/components/portfolio-table";
import { fetchQuotes } from "@/lib/yahoo";
import { toNumber } from "@/lib/calc";
import { getSupabaseEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import type { Holding, Quote } from "@/lib/types";

export const dynamic = "force-dynamic";

function mapHolding(row: Record<string, unknown>): Holding {
  return {
    id: String(row.id),
    user_id: String(row.user_id),
    ticker: String(row.ticker),
    name: row.name == null ? null : String(row.name),
    avg_price: toNumber(row.avg_price),
    quantity: toNumber(row.quantity),
    dividend_per_share_month: toNumber(row.dividend_per_share_month),
    dividends_lifetime: toNumber(row.dividends_lifetime),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

export default async function CarteiraPage() {
  if (!getSupabaseEnv().configured) {
    return null;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("holdings")
    .select("*")
    .order("ticker", { ascending: true });

  const holdings = (data ?? []).map((row) =>
    mapHolding(row as Record<string, unknown>),
  );

  let initialQuotes: Quote[] = [];
  let quotesError: string | null = null;

  if (holdings.length > 0) {
    try {
      initialQuotes = await fetchQuotes(holdings.map((h) => h.ticker));
    } catch (err) {
      quotesError =
        err instanceof Error ? err.message : "Falha ao carregar cotações.";
    }
  }

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium tracking-wide text-accent uppercase">
            Carteira
          </p>
          <h2 className="mt-1 text-3xl font-semibold tracking-tight">
            Fundos imobiliários
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            Preço atual via Yahoo Finance. Preço médio, quantidade e dividendos
            você controla. O P&L compara custo × valor de mercado. O lucro soma
            P&L e dividendos acumulados.
          </p>
        </div>
        <CloseMonthButton />
      </div>

      {error ? (
        <p className="mb-6 rounded-xl bg-negative/10 px-4 py-3 text-sm text-negative">
          {error.message}. Se as tabelas ainda não existem, execute{" "}
          <code className="rounded bg-accent-soft px-1.5">
            supabase/schema.sql
          </code>
          .
        </p>
      ) : null}

      <PortfolioTable
        holdings={holdings}
        initialQuotes={initialQuotes}
        quotesError={quotesError}
      />

      <section className="mt-10 rounded-2xl border border-line bg-surface p-5">
        <h3 className="mb-4 text-lg font-semibold">Adicionar fundo</h3>
        <HoldingForm action={createHolding} submitLabel="Adicionar à carteira" />
      </section>
    </main>
  );
}
