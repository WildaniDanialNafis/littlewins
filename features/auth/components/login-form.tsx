import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { LoginSessionBadge } from "./login-session-badge";

export function LoginForm({ username, password, remember, showPassword, busy, submitting, error, onUsernameChange, onPasswordChange, onRememberChange, onTogglePassword, onSubmit }: {
  username: string;
  password: string;
  remember: boolean;
  showPassword: boolean;
  busy: boolean;
  submitting: boolean;
  error?: string | null;
  onUsernameChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onRememberChange: (value: boolean) => void;
  onTogglePassword: () => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <form onSubmit={onSubmit} className="mt-7 grid gap-4" noValidate aria-describedby={error ? "login-form-error" : undefined}>
      <label className="block">
        <span className="mb-2 block text-xs font-semibold text-stone-700">Username</span>
        <input
          type="text"
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          autoFocus
          value={username}
          onChange={(event) => onUsernameChange(event.target.value)}
          placeholder="Masukkan username"
          disabled={busy}
          aria-invalid={Boolean(error)}
          className="ui-input min-h-12 w-full px-4 text-[15px] disabled:cursor-not-allowed disabled:opacity-60"
        />
      </label>

      <label className="block">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5 sm:gap-3">
          <span className="text-xs font-semibold text-stone-700">Password</span>
          <span className="text-[10px] text-stone-400 sm:block">Gunakan password akunmu.</span>
        </div>
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => onPasswordChange(event.target.value)}
            placeholder="Masukkan password"
            disabled={busy}
            aria-invalid={Boolean(error)}
            className="ui-input min-h-12 w-full px-4 pr-12 text-[15px] disabled:cursor-not-allowed disabled:opacity-60"
          />
          <button
            type="button"
            onClick={onTogglePassword}
            disabled={busy}
            className="absolute right-1.5 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-xl text-stone-400 transition hover:bg-[var(--lw-sage)] hover:text-[var(--lw-emerald-dark)] focus:outline-none focus:ring-4 focus:ring-[rgba(46,139,104,.10)] disabled:cursor-not-allowed disabled:opacity-40"
            aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </label>

      <div className="rounded-[1.15rem] border border-[var(--lw-sage-strong)] bg-[var(--lw-sage)]/55 p-3.5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="inline-flex min-h-9 cursor-pointer items-center gap-2.5">
            <input type="checkbox" aria-label="Ingat saya" checked={remember} onChange={(event) => onRememberChange(event.target.checked)} disabled={busy} className="h-4 w-4 rounded border-stone-300 accent-[var(--lw-emerald)]" />
            <span className="text-xs font-medium text-stone-600">Tetap masuk di perangkat ini</span>
          </label>
          <LoginSessionBadge remember={remember} />
        </div>
      </div>

      <button
        type="submit"
        disabled={busy}
        className="button-chibi group inline-flex min-h-[3.2rem] w-full items-center justify-center gap-2 rounded-[1.1rem] bg-[var(--lw-emerald)] px-5 text-sm font-semibold text-white shadow-[0_16px_30px_-16px_rgba(46,139,104,.55)] transition duration-200 hover:-translate-y-0.5 hover:bg-[var(--lw-emerald-dark)] hover:shadow-[0_18px_34px_-16px_rgba(46,139,104,.5)] focus:outline-none focus:ring-4 focus:ring-[rgba(46,139,104,.14)] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? (
          <>
            <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" aria-hidden="true" />
            <span>Memproses login…</span>
          </>
        ) : (
          <>
            <span>Masuk ke ruang belajar</span>
            <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
          </>
        )}
      </button>

      {error ? <p id="login-form-error" className="sr-only">{error}</p> : null}
    </form>
  );
}
