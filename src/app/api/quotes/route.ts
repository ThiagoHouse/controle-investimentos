import { NextResponse } from "next/server";
import { fetchQuotes } from "@/lib/yahoo";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    if (!data.user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const tickersParam = searchParams.get("tickers") ?? "";
    const tickers = tickersParam
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    if (tickers.length === 0) {
      return NextResponse.json({ quotes: [] });
    }

    const quotes = await fetchQuotes(tickers);
    return NextResponse.json({ quotes });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Falha ao buscar cotações.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
