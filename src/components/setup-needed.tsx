import Link from "next/link";

export function SetupNeeded() {
  return (
    <main className="mx-auto flex min-h-full w-full max-w-2xl flex-1 flex-col justify-center px-6 py-16">
      <p className="text-sm font-medium tracking-wide text-accent uppercase">
        Controle de Investimentos
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">
        Falta conectar o Supabase e a Brapi
      </h1>
      <p className="mt-3 max-w-xl text-muted">
        O app já está pronto para carteira de FIIs, cotações e dividendos. Configure
        as variáveis de ambiente e o schema para começar.
      </p>

      <ol className="mt-8 space-y-4 rounded-2xl border border-line bg-surface p-6 text-sm leading-6">
        <li>
          <strong>1.</strong> Crie um projeto em{" "}
          <a
            className="text-accent underline"
            href="https://supabase.com/dashboard"
            target="_blank"
            rel="noreferrer"
          >
            supabase.com
          </a>
          .
        </li>
        <li>
          <strong>2.</strong> Copie a URL e a chave publicável (ou anon) para{" "}
          <code className="rounded bg-accent-soft px-1.5">.env.local</code>, no
          formato do{" "}
          <code className="rounded bg-accent-soft px-1.5">.env.example</code>.
        </li>
        <li>
          <strong>3.</strong> Adicione também{" "}
          <code className="rounded bg-accent-soft px-1.5">BRAPI_API_KEY</code>{" "}
          (obtenha em brapi.dev).
        </li>
        <li>
          <strong>4.</strong> No SQL Editor, execute{" "}
          <code className="rounded bg-accent-soft px-1.5">
            supabase/schema.sql
          </code>
          .
        </li>
        <li>
          <strong>5.</strong> Em Authentication, pode desativar Confirm email
          enquanto testa localmente. Reinicie o{" "}
          <code className="rounded bg-accent-soft px-1.5">npm run dev</code>.
        </li>
      </ol>

      <p className="mt-6 text-sm text-muted">
        Depois disso, a tela inicial vira o login.{" "}
        <Link className="text-accent underline" href="/entrar">
          Tentar entrar
        </Link>
      </p>
    </main>
  );
}
