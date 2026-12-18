import { getBrapiEnv } from "@/lib/env";
import { normalizeTicker } from "@/lib/calc";
import { trustedFetch } from "@/lib/trusted-fetch";
import type { Quote } from "@/lib/types";

type BrapiResult = {
  symbol?: string;
  shortName?: string;
  regularMarketPrice?: number;
  regularMarketChangePercent?: number;
};

type BrapiResponse = {
  results?: BrapiResult[];
};

type CacheEntry = {
  expiresAt: number;
  quotes: Record<string, Quote>;
};

const CACHE_TTL_MS = 2 * 60 * 1000;
const quoteCache = new Map<string, CacheEntry>();

function cacheKey(tickers: string[]) {
  return [...tickers].sort().join(",");
}

export async function fetchQuotes(rawTickers: string[]): Promise<Quote[]> {
  const tickers = [
    ...new Set(rawTickers.map(normalizeTicker).filter(Boolean)),
  ];

  if (tickers.length === 0) return [];

  const key = cacheKey(tickers);
  const cached = quoteCache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return tickers.map(
      (ticker) =>
        cached.quotes[ticker] ?? {
          ticker,
          price: null,
        },
    );
  }

  const { key: apiKey, configured } = getBrapiEnv();
  if (!configured || !apiKey) {
    throw new Error(
      "BRAPI_API_KEY não configurada. Adicione a chave no .env.local.",
    );
  }

  const response = await trustedFetch(
    `https://brapi.dev/api/quote/${tickers.join(",")}`,
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
    },
  );

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new Error(
      `Falha ao consultar Brapi (${response.status})${body ? `: ${body.slice(0, 160)}` : ""}`,
    );
  }

  const data = (await response.json()) as BrapiResponse;
  const bySymbol = new Map<string, Quote>();

  for (const item of data.results ?? []) {
    const ticker = normalizeTicker(item.symbol ?? "");
    if (!ticker) continue;
    bySymbol.set(ticker, {
      ticker,
      price:
        typeof item.regularMarketPrice === "number"
          ? item.regularMarketPrice
          : null,
      shortName: item.shortName ?? null,
      changePercent:
        typeof item.regularMarketChangePercent === "number"
          ? item.regularMarketChangePercent
          : null,
    });
  }

  const quotesMap: Record<string, Quote> = {};
  const quotes = tickers.map((ticker) => {
    const quote = bySymbol.get(ticker) ?? { ticker, price: null };
    quotesMap[ticker] = quote;
    return quote;
  });

  quoteCache.set(key, {
    expiresAt: Date.now() + CACHE_TTL_MS,
    quotes: quotesMap,
  });

  return quotes;
}
