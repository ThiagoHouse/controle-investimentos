import Link from "next/link";
import { signIn } from "@/app/actions/auth";
import { AuthForm } from "@/components/auth-form";
import { SetupNeeded } from "@/components/setup-needed";
import { getSupabaseEnv } from "@/lib/env";

export default function LoginPage() {
  if (!getSupabaseEnv().configured) {
    return <SetupNeeded />;
  }

  return (
    <main className="mx-auto flex min-h-full w-full max-w-md flex-1 flex-col justify-center px-6 py-16">
      <p className="text-sm font-medium tracking-wide text-accent uppercase">
        Acesso
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">Entrar</h1>
      <p className="mt-2 mb-8 text-sm text-muted">
        Sua carteira de FIIs fica protegida por login no Supabase.
      </p>
      <div className="rounded-2xl border border-line bg-surface p-6">
        <AuthForm action={signIn} submitLabel="Entrar" />
      </div>
      <p className="mt-6 text-sm text-muted">
        Ainda não tem conta?{" "}
        <Link className="font-medium text-accent underline" href="/cadastro">
          Criar cadastro
        </Link>
      </p>
    </main>
  );
}
