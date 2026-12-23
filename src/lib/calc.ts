import type { Holding, HoldingRow, PortfolioTotals, Quote } from "@/lib/types";

export function toNumber(value: unknown, fallback = 0) {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export function currentYearMonth(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export function formatBRL(value: number | null | undefined) {
  if (value == null || !Number.isFinite(value)) return "—";
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export function formatNumber(value: number | null | undefined, digits = 2) {
  if (value == null || !Number.isFinite(value)) return "—";
  return new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

export function normalizeTicker(raw: string) {
  return raw.trim().toUpperCase().replace(/\s+/g, "");
}

export function buildHoldingRow(
  holding: Holding,
  quote?: Quote | null,
): HoldingRow {
  const avgPrice = toNumber(holding.avg_price);
  const quantity = toNumber(holding.quantity);
  const dividendPerShare = toNumber(holding.dividend_per_share_month);
  const currentPrice =
    quote?.price != null && Number.isFinite(quote.price) ? quote.price : null;
  const costTotal = avgPrice * quantity;
  const marketTotal = currentPrice != null ? currentPrice * quantity : null;
  const pnl = marketTotal != null ? marketTotal - costTotal : null;
  const dividendsLifetime = toNumber(holding.dividends_lifetime);

  return {
    ...holding,
    avg_price: avgPrice,
    quantity,
    dividend_per_share_month: dividendPerShare,
    dividends_lifetime: dividendsLifetime,
    currentPrice,
    costTotal,
    marketTotal,
    pnl,
    dividendMonthTotal: dividendPerShare * quantity,
    profit: pnl != null ? pnl + dividendsLifetime : null,
  };
}

export function sumPortfolio(rows: HoldingRow[]): PortfolioTotals {
  const totals = rows.reduce(
    (acc, row) => {
      acc.costTotal += row.costTotal;
      acc.marketTotal += row.marketTotal ?? 0;
      acc.pnl += row.pnl ?? 0;
      acc.dividendMonthTotal += row.dividendMonthTotal;
      acc.dividendsLifetime += row.dividends_lifetime;
      return acc;
    },
    {
      costTotal: 0,
      marketTotal: 0,
      pnl: 0,
      dividendMonthTotal: 0,
      dividendsLifetime: 0,
    },
  );

  return {
    ...totals,
    totalProfit: totals.pnl + totals.dividendsLifetime,
  };
}
