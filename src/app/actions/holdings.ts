"use server";

import { revalidatePath } from "next/cache";
import { currentYearMonth, normalizeTicker, toNumber } from "@/lib/calc";
import { toActionError } from "@/lib/errors";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/types";

function readString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function readNumber(formData: FormData, key: string) {
  const raw = readString(formData, key).replace(",", ".");
  if (!raw) return 0;
  return toNumber(raw, Number.NaN);
}

async function requireUserId() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    throw new Error("Faça login para continuar.");
  }
  return { supabase, userId: data.user.id };
}

export async function createHolding(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ticker = normalizeTicker(readString(formData, "ticker"));
  const name = readString(formData, "name") || null;
  const avgPrice = readNumber(formData, "avg_price");
  const quantity = readNumber(formData, "quantity");
  const dividendPerShare = readNumber(formData, "dividend_per_share_month");
  const dividendsLifetime = readNumber(formData, "dividends_lifetime");

  if (!ticker) return { error: "Informe o ticker do fundo." };
  if (!Number.isFinite(avgPrice) || avgPrice < 0) {
    return { error: "Preço médio inválido." };
  }
  if (!Number.isFinite(quantity) || quantity < 0) {
    return { error: "Quantidade inválida." };
  }
  if (!Number.isFinite(dividendPerShare) || dividendPerShare < 0) {
    return { error: "Rendimento por cota inválido." };
  }
  if (!Number.isFinite(dividendsLifetime) || dividendsLifetime < 0) {
    return { error: "Dividendos acumulados inválidos." };
  }

  try {
    const { supabase, userId } = await requireUserId();
    const { error } = await supabase.from("holdings").insert({
      user_id: userId,
      ticker,
      name,
      avg_price: avgPrice,
      quantity,
      dividend_per_share_month: dividendPerShare,
      dividends_lifetime: dividendsLifetime,
    });

    if (error) {
      return { error: toActionError(error, error.message) };
    }
  } catch (error) {
    return { error: toActionError(error, "Não foi possível adicionar o fundo.") };
  }

  revalidatePath("/carteira");
  return { success: `${ticker} adicionado à carteira.` };
}

export async function updateHolding(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const id = readString(formData, "id");
  const ticker = normalizeTicker(readString(formData, "ticker"));
  const name = readString(formData, "name") || null;
  const avgPrice = readNumber(formData, "avg_price");
  const quantity = readNumber(formData, "quantity");
  const dividendPerShare = readNumber(formData, "dividend_per_share_month");
  const dividendsLifetime = readNumber(formData, "dividends_lifetime");

  if (!id) return { error: "Fundo não encontrado." };
  if (!ticker) return { error: "Informe o ticker do fundo." };
  if (!Number.isFinite(avgPrice) || avgPrice < 0) {
    return { error: "Preço médio inválido." };
  }
  if (!Number.isFinite(quantity) || quantity < 0) {
    return { error: "Quantidade inválida." };
  }
  if (!Number.isFinite(dividendPerShare) || dividendPerShare < 0) {
    return { error: "Rendimento por cota inválido." };
  }
  if (!Number.isFinite(dividendsLifetime) || dividendsLifetime < 0) {
    return { error: "Dividendos acumulados inválidos." };
  }

  try {
    const { supabase, userId } = await requireUserId();
    const { error } = await supabase
      .from("holdings")
      .update({
        ticker,
        name,
        avg_price: avgPrice,
        quantity,
        dividend_per_share_month: dividendPerShare,
        dividends_lifetime: dividendsLifetime,
      })
      .eq("id", id)
      .eq("user_id", userId);

    if (error) {
      return { error: toActionError(error, error.message) };
    }
  } catch (error) {
    return { error: toActionError(error, "Não foi possível atualizar o fundo.") };
  }

  revalidatePath("/carteira");
  return { success: `${ticker} atualizado.` };
}

export async function deleteHolding(formData: FormData): Promise<void> {
  const id = readString(formData, "id");
  if (!id) return;

  const { supabase, userId } = await requireUserId();
  await supabase.from("holdings").delete().eq("id", id).eq("user_id", userId);
  revalidatePath("/carteira");
}

export async function closeMonth(): Promise<ActionState> {
  const yearMonth = currentYearMonth();

  try {
    const { supabase, userId } = await requireUserId();
    const { data: holdings, error } = await supabase
      .from("holdings")
      .select("*")
      .eq("user_id", userId);

    if (error) {
      return { error: toActionError(error, error.message) };
    }

    if (!holdings?.length) {
      return { error: "Não há fundos na carteira para fechar o mês." };
    }

    for (const holding of holdings) {
      const dividendPerShare = toNumber(holding.dividend_per_share_month);
      const quantity = toNumber(holding.quantity);
      const monthTotal = dividendPerShare * quantity;

      const { data: existingMonth, error: existingError } = await supabase
        .from("dividend_months")
        .select("total_amount")
        .eq("holding_id", holding.id)
        .eq("year_month", yearMonth)
        .maybeSingle();

      if (existingError) {
        return { error: toActionError(existingError, existingError.message) };
      }

      const previousTotal = toNumber(existingMonth?.total_amount);
      const lifetime =
        toNumber(holding.dividends_lifetime) - previousTotal + monthTotal;

      const { error: upsertError } = await supabase
        .from("dividend_months")
        .upsert(
          {
            holding_id: holding.id,
            user_id: userId,
            year_month: yearMonth,
            dividend_per_share: dividendPerShare,
            quantity,
            total_amount: monthTotal,
          },
          { onConflict: "holding_id,year_month" },
        );

      if (upsertError) {
        return { error: toActionError(upsertError, upsertError.message) };
      }

      const { error: updateError } = await supabase
        .from("holdings")
        .update({
          dividends_lifetime: Math.max(0, lifetime),
          dividend_per_share_month: 0,
        })
        .eq("id", holding.id)
        .eq("user_id", userId);

      if (updateError) {
        return { error: toActionError(updateError, updateError.message) };
      }
    }
  } catch (error) {
    return { error: toActionError(error, "Não foi possível fechar o mês.") };
  }

  revalidatePath("/carteira");
  return {
    success: `Mês ${yearMonth} fechado. Dividendos somados ao acumulado e rendimento/cota zerado.`,
  };
}
