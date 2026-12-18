import { signOut } from "@/app/actions/auth";

type AppHeaderProps = {
  email?: string;
};

export function AppHeader({ email }: AppHeaderProps) {
  return (
    <header className="border-b border-line bg-surface/85 backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-6 py-4">
        <div>
          <p className="text-xs font-medium tracking-[0.18em] text-accent uppercase">
            FIIs
          </p>
          <h1 className="text-lg font-semibold">Controle de Investimentos</h1>
        </div>
        <div className="flex items-center gap-3 text-sm">
          {email ? (
            <span className="hidden text-muted sm:inline">{email}</span>
          ) : null}
          <form action={signOut}>
            <button
              type="submit"
              className="rounded-xl border border-line px-3 py-1.5 text-sm hover:bg-accent-soft"
            >
              Sair
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
