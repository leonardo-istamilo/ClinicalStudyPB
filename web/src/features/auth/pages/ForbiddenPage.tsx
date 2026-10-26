import { Link, useLocation } from "react-router-dom";
import { canAccessRole, routePermissions } from "../access";
import { useAuth } from "../context/AuthContext";

export function ForbiddenPage() {
  const location = useLocation();
  const deniedByApi = (location.state as { deniedByApi?: boolean } | null)?.deniedByApi === true;
  const { user } = useAuth();
  const canSeeStudies = canAccessRole(user?.role, routePermissions.studies);

  return (
    <main className="mx-auto flex min-h-[60vh] max-w-3xl items-center px-5 py-12 sm:px-8">
      <section className="w-full rounded-3xl border border-amber-200 bg-white p-8 shadow-sm sm:p-12">
        <p className="text-sm font-bold uppercase tracking-wider text-amber-700">
          Acesso negado
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
          Você não tem permissão para acessar esta página.
        </h1>
        <p className="mt-4 leading-relaxed text-slate-600">
          {deniedByApi
            ? "O servidor recusou esta operação por falta de permissão. Se precisar de acesso, procure um administrador."
            : `O perfil ${user?.role ?? "atual"} não está autorizado a visualizar este conteúdo. Se precisar de acesso, procure um administrador.`}
        </p>
        <p className="mt-2 text-sm text-slate-500">
          {deniedByApi
            ? "A solicitação recebeu uma resposta HTTP 403. Nenhuma informação da sessão foi apagada."
            : "Esta mensagem é um controle de navegação do frontend. A autorização definitiva será feita pela API."}
        </p>
        <Link
          to={canSeeStudies ? "/studies" : "/login"}
          className="mt-7 inline-flex rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
        >
          {canSeeStudies ? "Ir para estudos" : "Voltar ao login"}
        </Link>
      </section>
    </main>
  );
}
