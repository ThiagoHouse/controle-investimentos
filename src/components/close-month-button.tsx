"use client";

import { useState, useTransition } from "react";
import { closeMonth } from "@/app/actions/holdings";
import { currentYearMonth } from "@/lib/calc";

export function CloseMonthButton() {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const yearMonth = currentYearMonth();

  function handleClick() {
    const ok = window.confirm(
      `Fechar o mês ${yearMonth}?\n\nIsso grava o rendimento atual de cada fundo, soma no acumulado e zera o div./cota do mês.`,
    );
    if (!ok) return;

    setMessage(null);
    setError(null);
    startTransition(async () => {
      const result = await closeMonth();
      if (result.error) setError(result.error);
      if (result.success) setMessage(result.success);
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={handleClick}
        disabled={pending}
        className="rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-medium hover:bg-accent-soft disabled:opacity-60"
      >
        {pending ? "Fechando..." : `Fechar mês ${yearMonth}`}
      </button>
      {error ? <p className="text-sm text-negative">{error}</p> : null}
      {message ? <p className="text-sm text-accent">{message}</p> : null}
    </div>
  );
}
