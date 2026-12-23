export type Holding = {
  id: string;
  user_id: string;
  ticker: string;
  name: string | null;
  avg_price: number;
  quantity: number;
  dividend_per_share_month: number;
  dividends_lifetime: number;
  created_at: string;
  updated_at: string;
};

export type DividendMonth = {
  id: string;
  holding_id: string;
  user_id: string;
  year_month: string;
  dividend_per_share: number;
  quantity: number;
  total_amount: number;
  created_at: string;
};

export type Quote = {
  ticker: string;
  price: number | null;
  shortName?: string | null;
  changePercent?: number | null;
};

export type HoldingRow = Holding & {
  currentPrice: number | null;
  costTotal: number;
  marketTotal: number | null;
  pnl: number | null;
  dividendMonthTotal: number;
  profit: number | null;
};

export type PortfolioTotals = {
  costTotal: number;
  marketTotal: number;
  pnl: number;
  dividendMonthTotal: number;
  dividendsLifetime: number;
  /** Ganho de capital (P&L) + dividendos acumulados */
  totalProfit: number;
};

export type ActionState = {
  error?: string;
  success?: string;
};
