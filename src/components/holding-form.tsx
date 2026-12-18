"use client";

import { useActionState, useEffect } from "react";
import type { ActionState, Holding } from "@/lib/types";

type HoldingFormProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  holding?: Holding;
  submitLabel: string;
  onSuccess?: () => void;
};

const initialState: ActionState = {};

export function HoldingForm({
  action,
  holding,
  submitLabel,
  onSuccess,
}: HoldingFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);

  useEffect(() => {
    if (state.success) onSuccess?.();
  }, [state.success, onSuccess]);

  return (
    <form action={formAction} className="grid gap-3 sm:grid-cols-2">
      {holding ? <input type="hidden" name="id" value={holding.id} /> : null}

      <label className="flex flex-col gap-1.5 text-sm">
        <span className="font-medium">Ticker</span>
        <input
          name="ticker"
          required
          defaultValue={holding?.ticker ?? ""}
          placeholder="VGIR11"
          className="rounded-xl border border-line bg-white px-3 py-2.5 uppercase outline-none focus:border-accent"
        />
      </label>

      <label className="flex flex-col gap-1.5 text-sm">
        <span className="font-medium">Nome (opcional)</span>
        <input
          name="name"
          defaultValue={holding?.name ?? ""}
          placeholder="Valora CRI CDI"
          className="rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-accent"
        />
      </label>

      <label className="flex flex-col gap-1.5 text-sm">
        <span className="font-medium">Preço médio</span>
        <input
          name="avg_price"
          required
          inputMode="decimal"
          defaultValue={holding?.avg_price ?? ""}
          placeholder="9,85"
          className="rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-accent"
        />
      </label>

      <label className="flex flex-col gap-1.5 text-sm">
        <span className="font-medium">Quantidade</span>
        <input
          name="quantity"
          required
          inputMode="decimal"
          defaultValue={holding?.quantity ?? ""}
          placeholder="887"
          className="rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-accent"
        />
      </label>

      <label className="flex flex-col gap-1.5 text-sm">
        <span className="font-medium">Div. / cota (mês)</span>
        <input
          name="dividend_per_share_month"
          inputMode="decimal"
          defaultValue={holding?.dividend_per_share_month ?? 0}
          placeholder="0,10"
          className="rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-accent"
        />
      </label>

      <label className="flex flex-col gap-1.5 text-sm">
        <span className="font-medium">Div. acumulado</span>
        <input
          name="dividends_lifetime"
          inputMode="decimal"
          defaultValue={holding?.dividends_lifetime ?? 0}
          placeholder="0"
          className="rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-accent"
        />
      </label>

      {state.error ? (
        <p className="sm:col-span-2 rounded-xl bg-negative/10 px-3 py-2 text-sm text-negative">
          {state.error}
        </p>
      ) : null}

      {state.success ? (
        <p className="sm:col-span-2 rounded-xl bg-accent-soft px-3 py-2 text-sm text-accent">
          {state.success}
        </p>
      ) : null}

      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded-xl bg-accent px-5 py-2.5 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-60"
        >
          {pending ? "Salvando..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
