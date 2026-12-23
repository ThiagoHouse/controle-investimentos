"use client";

import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import { deleteHolding, updateHolding } from "@/app/actions/holdings";
import { HoldingForm } from "@/components/holding-form";
import {
  buildHoldingRow,
  formatBRL,
  formatNumber,
  sumPortfolio,
} from "@/lib/calc";
import type { Holding, Quote } from "@/lib/types";

type PortfolioTableProps = {
  holdings: Holding[];
  initialQuotes: Quote[];
  quotesError?: string | null;
};

export function PortfolioTable({
  holdings,
  initialQuotes,
  quotesError,
}: PortfolioTableProps) {
  const [quotes, setQuotes] = useState<Quote[]>(initialQuotes);
  const [error, setError] = useState<string | null>(quotesError ?? null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [refreshing, startRefresh] = useTransition();

  useEffect(() => {
    setQuotes(initialQuotes);
    setError(quotesError ?? null);
  }, [initialQuotes, quotesError]);

  const quoteMap = useMemo(() => {
    const map = new Map<string, Quote>();
    for (const quote of quotes) map.set(quote.ticker, quote);
    return map;
  }, [quotes]);

  const rows = useMemo(
    () =>
      holdings.map((holding) =>
        buildHoldingRow(holding, quoteMap.get(holding.ticker)),
      ),
    [holdings, quoteMap],
  );

  const totals = useMemo(() => sumPortfolio(rows), [rows]);

  const refreshQuotes = useCallback(() => {
    if (holdings.length === 0) return;
    const tickers = holdings.map((h) => h.ticker).join(",");
    startRefresh(async () => {
      try {
        const response = await fetch(`/api/quotes?tickers=${encodeURIComponent(tickers)}`, {
          cache: "no-store",
        });
        const data = (await response.json()) as {
          quotes?: Quote[];
          error?: string;
        };
        if (!response.ok) {
          setError(data.error ?? "Falha ao atualizar cotações.");
          return;
        }
        setQuotes(data.quotes ?? []);
        setError(null);
      } catch {
        setError("Falha ao atualizar cotações.");
      }
    });
  }, [holdings]);

  return (
    <div className="space-y-6">
      <div className="grid gap-3 lg:grid-cols-3">
        <div className="rounded-2xl border border-line bg-surface px-5 py-4 sm:col-span-1 lg:col-span-1">
          <p className="text-xs tracking-wide text-muted uppercase">
            Lucro total
          </p>
          <p
            className={`mt-1 font-mono text-2xl font-semibold ${
              totals.totalProfit >= 0 ? "text-positive" : "text-negative"
            }`}
          >
            {formatBRL(totals.totalProfit)}
          </p>
          <dl className="mt-4 space-y-2 border-t border-line pt-3 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted">Ganho de capital</dt>
              <dd
                className={`font-mono ${
                  totals.pnl >= 0 ? "text-positive" : "text-negative"
                }`}
              >
                {formatBRL(totals.pnl)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted">Dividendos recebidos</dt>
              <dd className="font-mono text-dividend">
                {formatBRL(totals.dividendsLifetime)}
              </dd>
            </div>
          </dl>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:col-span-2 lg:grid-cols-2 xl:grid-cols-4">
          <Summary label="Custo total" value={formatBRL(totals.costTotal)} />
          <Summary
            label="Valor de mercado"
            value={formatBRL(totals.marketTotal)}
          />
          <Summary
            label="Div. do mês"
            value={formatBRL(totals.dividendMonthTotal)}
          />
          <Summary
            label="Div. acumulado"
            value={formatBRL(totals.dividendsLifetime)}
            tone="dividend"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={refreshQuotes}
          disabled={refreshing || holdings.length === 0}
          className="rounded-xl bg-accent px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-60"
        >
          {refreshing ? "Atualizando..." : "Atualizar cotações"}
        </button>
        {error ? <p className="text-sm text-negative">{error}</p> : null}
      </div>

      {holdings.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line bg-surface px-5 py-10 text-center text-muted">
          Nenhum fundo na carteira. Adicione o primeiro ticker abaixo.
        </p>
      ) : (
        <div className="table-scroll rounded-2xl border border-line bg-surface">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-line bg-card text-xs tracking-wide text-muted uppercase">
              <tr>
                <th className="px-4 py-3 font-medium">Fundo</th>
                <th className="px-4 py-3 font-medium">Preço atual</th>
                <th className="px-4 py-3 font-medium">Preço médio</th>
                <th className="px-4 py-3 font-medium">Qtd</th>
                <th className="px-4 py-3 font-medium">Custo</th>
                <th className="px-4 py-3 font-medium">Mercado</th>
                <th className="px-4 py-3 font-medium">P&L</th>
                <th className="px-4 py-3 font-medium">Div./cota</th>
                <th className="px-4 py-3 font-medium">Div. mês</th>
                <th className="px-4 py-3 font-medium">Div. acum.</th>
                <th className="px-4 py-3 font-medium">Lucro</th>
                <th className="px-4 py-3 font-medium">Ações</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-line/70 align-top">
                  <td className="px-4 py-3">
                    <div className="font-semibold tracking-wide">{row.ticker}</div>
                    {row.name ? (
                      <div className="text-xs text-muted">{row.name}</div>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 font-mono text-[13px]">
                    {formatBRL(row.currentPrice)}
                  </td>
                  <td className="px-4 py-3 font-mono text-[13px]">
                    {formatBRL(row.avg_price)}
                  </td>
                  <td className="px-4 py-3 font-mono text-[13px]">
                    {formatNumber(row.quantity, 0)}
                  </td>
                  <td className="px-4 py-3 font-mono text-[13px]">
                    {formatBRL(row.costTotal)}
                  </td>
                  <td className="px-4 py-3 font-mono text-[13px]">
                    {formatBRL(row.marketTotal)}
                  </td>
                  <td
                    className={`px-4 py-3 font-mono text-[13px] ${
                      row.pnl == null
                        ? ""
                        : row.pnl >= 0
                          ? "text-positive"
                          : "text-negative"
                    }`}
                  >
                    {formatBRL(row.pnl)}
                  </td>
                  <td className="px-4 py-3 font-mono text-[13px]">
                    {formatBRL(row.dividend_per_share_month)}
                  </td>
                  <td className="px-4 py-3 font-mono text-[13px]">
                    {formatBRL(row.dividendMonthTotal)}
                  </td>
                  <td className="px-4 py-3 font-mono text-[13px] text-dividend">
                    {formatBRL(row.dividends_lifetime)}
                  </td>
                  <td
                    className={`px-4 py-3 font-mono text-[13px] ${
                      row.profit == null
                        ? ""
                        : row.profit >= 0
                          ? "text-positive"
                          : "text-negative"
                    }`}
                    title="P&L + dividendos acumulados"
                  >
                    {formatBRL(row.profit)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col items-start gap-0.5">
                      <button
                        type="button"
                        onClick={() =>
                          setEditingId((id) => (id === row.id ? null : row.id))
                        }
                        aria-label={
                          editingId === row.id
                            ? `Fechar edição de ${row.ticker}`
                            : `Editar ${row.ticker}`
                        }
                        title={editingId === row.id ? "Fechar" : "Editar"}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-accent transition hover:bg-accent-soft"
                      >
                        {editingId === row.id ? <CloseIcon /> : <PencilIcon />}
                      </button>
                      <form action={deleteHolding}>
                        <input type="hidden" name="id" value={row.id} />
                        <button
                          type="submit"
                          aria-label={`Remover ${row.ticker}`}
                          title="Remover"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-negative transition hover:bg-negative/10"
                          onClick={(event) => {
                            if (
                              !window.confirm(
                                `Remover ${row.ticker} da carteira?`,
                              )
                            ) {
                              event.preventDefault();
                            }
                          }}
                        >
                          <TrashIcon />
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editingId
        ? (() => {
            const holding = holdings.find((item) => item.id === editingId);
            if (!holding) return null;
            return (
              <section className="rounded-2xl border border-line bg-surface p-5">
                <h2 className="mb-4 text-lg font-semibold">
                  Editar {holding.ticker}
                </h2>
                <HoldingForm
                  action={updateHolding}
                  holding={holding}
                  submitLabel="Salvar alterações"
                  onSuccess={() => setEditingId(null)}
                />
              </section>
            );
          })()
        : null}
    </div>
  );
}

function PencilIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-[18px] w-[18px]"
      aria-hidden="true"
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-[18px] w-[18px]"
      aria-hidden="true"
    >
      <path d="M4 7h16" />
      <path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
      <path d="M6 7v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-[18px] w-[18px]"
      aria-hidden="true"
    >
      <path d="M6 6l12 12" />
      <path d="M18 6 6 18" />
    </svg>
  );
}

function Summary({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "positive" | "negative" | "dividend";
}) {
  return (
    <div className="rounded-2xl border border-line bg-surface px-4 py-3">
      <p className="text-xs tracking-wide text-muted uppercase">{label}</p>
      <p
        className={`mt-1 font-mono text-lg font-medium ${
          tone === "positive"
            ? "text-positive"
            : tone === "negative"
              ? "text-negative"
              : tone === "dividend"
                ? "text-dividend"
                : ""
        }`}
      >
        {value}
      </p>
    </div>
  );
}
