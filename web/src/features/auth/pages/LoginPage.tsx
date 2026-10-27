import { useState, type SubmitEvent } from "react";
import { Brand } from "../../../shared/components/Brand";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useApiErrorHandler } from "../hooks/useApiErrorHandler";

export function LoginPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { login, isLoading } = useAuth();
  const handleApiError = useApiErrorHandler();
  const authFailure = (location.state as { authFailure?: string } | null)
    ?.authFailure;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const normalizedEmail = email.trim();
    if (!normalizedEmail || !password) {
      setError("Preencha o e-mail e a senha para continuar.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Informe um endereço de e-mail válido.");
      return;
    }
    try {
      const user = await login(normalizedEmail, password);
      setPassword("");
      const from = (location.state as { from?: unknown } | null)?.from;
      const defaultRoute =
        user.role === "ADMIN"
          ? "/users"
          : user.role === "PARTICIPANTE"
            ? "/403"
            : "/studies";
      const safeFrom =
        typeof from === "string" &&
        from.startsWith("/") &&
        !from.startsWith("//")
          ? from
          : defaultRoute;
      navigate(safeFrom, { replace: true, state: null });
    } catch (err) {
      setError(handleApiError(err, "login") ?? "Não foi possível entrar.");
    }
  }

  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-2">
      <section className="relative hidden min-h-screen flex-col overflow-hidden bg-linear-to-br from-[#06454e] via-[#08736d] to-[#159a86] px-[10%] py-14 text-white lg:flex">
        <div className="pointer-events-none absolute -right-48 -top-52 h-140 w-140 rounded-full border border-white/20 shadow-[0_0_0_90px_rgba(255,255,255,0.035),0_0_0_190px_rgba(255,255,255,0.025)]" />
        <div className="relative z-10">
          <Brand light />
        </div>

        <div className="relative z-10 my-auto max-w-xl py-16">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-teal-100">
            Gestão de estudos clínicos
          </p>
          <h1 className="mt-6 text-5xl font-extrabold leading-[1.12] tracking-tight xl:text-6xl">
            Organização que faz a pesquisa avançar.
          </h1>
          <p className="mt-7 max-w-lg text-lg leading-relaxed text-teal-50/90">
            Uma plataforma para acompanhar protocolos, organizar equipes e
            gerenciar participantes com clareza.
          </p>

          <div className="mt-12 max-w-md rounded-3xl border border-white/20 bg-white/10 p-6 shadow-lg backdrop-blur-sm">
            <p className="text-sm font-semibold">Visão operacional do estudo</p>
            <div className="mt-5 space-y-3" aria-hidden="true">
              <div className="h-3 w-full rounded-full bg-white/20">
                <div className="h-full w-4/5 rounded-full bg-teal-200" />
              </div>
              <div className="h-3 w-full rounded-full bg-white/20">
                <div className="h-full w-3/5 rounded-full bg-teal-200" />
              </div>
              <div className="h-3 w-full rounded-full bg-white/20">
                <div className="h-full w-3/4 rounded-full bg-teal-200" />
              </div>
            </div>
            <div className="mt-6 flex items-center justify-between text-xs text-teal-50/90">
              <span>Protocolos monitorados</span>
              <strong>Fluxo organizado</strong>
            </div>
          </div>
        </div>
        <p className="relative z-10 text-xs text-teal-50/85">
          Engenharia de Software II • UEPB
        </p>
      </section>

      <section className="flex min-h-screen items-center justify-center bg-[#fbfdfd] px-6 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <div className="mb-12 lg:hidden">
            <Brand />
          </div>

          <div className="mb-7 inline-flex items-center gap-2 rounded-full bg-teal-50 px-4 py-2 text-xs font-bold text-teal-700">
            <span aria-hidden="true">◈</span> Área de acesso
          </div>
          <h2 className="text-4xl font-bold tracking-tight text-slate-800">
            Bem-vindo de volta.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-500">
            Entre com seu e-mail e senha para acessar o sistema.
          </p>

          {authFailure === "expired" && (
            <p
              role="alert"
              className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
            >
              Sua sessão expirou ou não é mais válida. Entre novamente para
              continuar.
            </p>
          )}

          <form className="mt-9 space-y-5" onSubmit={handleSubmit} noValidate>
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                E-mail
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="username"
                placeholder="seuemail@exemplo.com"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setError("");
                }}
                aria-invalid={
                  Boolean(error) &&
                  (!email.trim() ||
                    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
              />
            </div>
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Senha
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Digite sua senha"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setError("");
                  }}
                  aria-invalid={Boolean(error) && !password}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 pr-20 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((current) => !current)}
                  className="absolute inset-y-0 right-3 my-auto h-fit rounded-md px-2 py-1 text-xs font-semibold text-teal-700 hover:bg-teal-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
                >
                  {showPassword ? "Ocultar" : "Mostrar"}
                </button>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-xl bg-teal-700 px-5 py-4 text-sm font-bold text-white shadow-sm transition hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              {isLoading ? "Autenticando..." : "Entrar no sistema"}{" "}
              <span aria-hidden="true" className="ml-2">
                →
              </span>
            </button>
          </form>

          <div className="mt-8 rounded-xl border border-teal-100 bg-teal-50/60 p-5 text-sm text-teal-900">
            <p className="font-bold">Acesso com a API do ClinicalStudyPB</p>
            <p className="mt-2 leading-relaxed text-teal-900/75">
              Utilize uma conta cadastrada na API. O token fica apenas na
              memória desta aba e é descartado ao sair ou recarregar a página.
            </p>
          </div>
          <p className="mt-10 text-center text-xs text-slate-400">
            ClinicalStudyPB • Sprint 1 • RF02
          </p>
        </div>
      </section>
    </main>
  );
}
