import { normalizeTicker } from "@/lib/calc";
import { trustedFetch } from "@/lib/trusted-fetch";
import type { Quote } from "@/lib/types";

type YahooChartResponse = {
  chart?: {
    result?: Array<{
      meta?: {
        symbol?: string;
        shortName?: string;
        longName?: string;
        regularMarketPrice?: number;
        regularMarketChangePercent?: number;
      };
    }>;
    error?: { description?: string } | null;
  };
};

type CacheEntry = {
  expiresAt: number;
  quote: Quote;
};

const CACHE_TTL_MS = 2 * 60 * 1000;
const CONCURRENCY = 4;
const quoteCache = new Map<string, CacheEntry>();

function yahooSymbol(ticker: string) {
  return `${ticker}.SA`;
}

async function fetchYahooQuote(ticker: string): Promise<Quote> {
  const cached = quoteCache.get(ticker);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.quote;
  }

  const symbol = yahooSymbol(ticker);
  const response = await trustedFetch(
    `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=1d`,
    {
      headers: {
        Accept: "application/json",
        "User-Agent": "Mozilla/5.0",
      },
    },
  );

  if (!response.ok) {
    throw new Error(`Falha ao consultar Yahoo (${response.status}) para ${ticker}.`);
  }

  const data = (await response.json()) as YahooChartResponse;
  const meta = data.chart?.result?.[0]?.meta;
  if (!meta) {
    const detail = data.chart?.error?.description;
    throw new Error(
      detail
        ? `Yahoo não retornou cotação para ${ticker}: ${detail}`
        : `Yahoo não retornou cotação para ${ticker}.`,
    );
  }

  const quote: Quote = {
    ticker,
    price:
      typeof meta.regularMarketPrice === "number" ? meta.regularMarketPrice : null,
    shortName: meta.shortName ?? meta.longName ?? null,
    changePercent:
      typeof meta.regularMarketChangePercent === "number"
        ? meta.regularMarketChangePercent
        : null,
  };

  quoteCache.set(ticker, {
    expiresAt: Date.now() + CACHE_TTL_MS,
    quote,
  });

  return quote;
}

async function mapPool<T, R>(
  items: T[],
  limit: number,
  mapper: (item: T) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let nextIndex = 0;

  async function worker() {
    while (nextIndex < items.length) {
      const index = nextIndex;
      nextIndex += 1;
      results[index] = await mapper(items[index]);
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, () => worker()),
  );
  return results;
}

export async function fetchQuotes(rawTickers: string[]): Promise<Quote[]> {
  const tickers = [
    ...new Set(rawTickers.map(normalizeTicker).filter(Boolean)),
  ];

  if (tickers.length === 0) return [];

  const settled = await mapPool(tickers, CONCURRENCY, async (ticker) => {
    try {
      return { quote: await fetchYahooQuote(ticker) };
    } catch (error) {
      return {
        quote: { ticker, price: null } satisfies Quote,
        error:
          error instanceof Error
            ? error.message
            : `Falha ao consultar Yahoo para ${ticker}.`,
      };
    }
  });

  const quotes = settled.map((item) => item.quote);
  const errors = settled
    .map((item) => item.error)
    .filter((message): message is string => Boolean(message));

  if (quotes.every((quote) => quote.price == null) && errors.length > 0) {
    throw new Error(errors[0]);
  }

  return quotes;
}
