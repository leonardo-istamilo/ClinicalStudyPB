import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { UserRoleBadge, UserStatusBadge } from "../components/UserBadges";
import { FeedbackMessage } from "../../../shared/components/FeedbackMessage";
import { useUsers } from "../context/UsersContext";
import type { User, UserRole } from "../types";

type RoleFilter = UserRole | "TODOS";

const filters: { value: RoleFilter; label: string }[] = [
  { value: "TODOS", label: "Todos os perfis" },
  { value: "ADMIN", label: "Administrador" },
  { value: "PESQUISADOR", label: "Pesquisador" },
  { value: "COORDENADOR", label: "Coordenador" },
  { value: "PARTICIPANTE", label: "Participante" },
];

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function initials(name: string): string {
  const words = name.trim().split(/\s+/);
  return (
    words.length > 1
      ? words[0][0] + words[words.length - 1][0]
      : words[0].slice(0, 2)
  ).toUpperCase();
}

function MetricCard({
  title,
  value,
  symbol,
}: {
  title: string;
  value: number;
  symbol: string;
}) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <span
        aria-hidden="true"
        className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-teal-50 text-xl font-bold text-teal-700"
      >
        {symbol}
      </span>
      <div>
        <p className="text-sm text-slate-500">{title}</p>
        <strong className="mt-1 block text-2xl text-slate-800">{value}</strong>
      </div>
    </div>
  );
}

function UserActions({ user }: { user: User }) {
  return (
    <Link
      to={`/users/${user.id}/edit`}
      aria-label={`Editar ${user.name}`}
      className="inline-flex rounded-lg border border-teal-200 px-3 py-2 text-xs font-semibold text-teal-700 hover:bg-teal-50"
    >
      Editar
    </Link>
  );
}

export function UsersPage() {
  const {
    users,
    loading,
    error,
    refreshUsers,
    page,
    setPage,
    totalElements,
    totalPages,
  } = useUsers();
  const location = useLocation();
  const navigate = useNavigate();
  const noticeValue = (location.state as { notice?: unknown } | null)?.notice;
  const notice = typeof noticeValue === "string" ? noticeValue : undefined;
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("TODOS");

  const term = normalize(search);
  const visibleUsers = users.filter((user) => {
    const matchesRole = roleFilter === "TODOS" || user.role === roleFilter;
    const matchesSearch =
      !term || normalize(`${user.name} ${user.email}`).includes(term);
    return matchesRole && matchesSearch;
  });

  const activeCount = users.filter((user) => user.active).length;
  const adminCount = users.filter((user) => user.role === "ADMIN").length;

  function clearFilters() {
    setSearch("");
    setRoleFilter("TODOS");
  }

  return (
    <div className="flex min-h-screen bg-[#f5f8fa] text-slate-800">
      <div className="min-w-0 flex-1">
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8 lg:py-10">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-700">
            Administração
          </p>
          <div className="mt-3 flex flex-wrap items-start justify-between gap-5">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Gerenciamento de usuários
              </h1>
              <p className="mt-2 text-sm text-slate-500 sm:text-base">
                Cadastre, atualize e consulte usuários do ClinicalStudyPB.
              </p>
            </div>
            <Link
              to="/users/new"
              className="inline-flex items-center rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800"
            >
              + Novo usuário
            </Link>
          </div>

          {notice && (
            <div className="mt-6">
              <FeedbackMessage
                tone="success"
                onDismiss={() =>
                  navigate(
                    `${location.pathname}${location.search}${location.hash}`,
                    {
                      replace: true,
                      state: null,
                    },
                  )
                }
              >
                {notice}
              </FeedbackMessage>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-800"
            >
              {error}{" "}
              <button
                type="button"
                onClick={() => void refreshUsers()}
                className="ml-3 font-semibold underline"
              >
                Tentar novamente
              </button>
            </div>
          )}
          {loading && (
            <p role="status" className="mt-5 text-sm text-teal-700">
              Carregando usuários...
            </p>
          )}
          <section
            aria-label="Resumo dos usuários"
            className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
          >
            <MetricCard
              title="Total de usuários"
              value={totalElements}
              symbol="●"
            />
            <MetricCard
              title="Ativos nesta página"
              value={activeCount}
              symbol="✓"
            />
            <MetricCard
              title="Administradores nesta página"
              value={adminCount}
              symbol="◆"
            />
          </section>

          <section
            aria-labelledby="users-heading"
            className="mt-7 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
          >
            <div className="flex flex-col gap-5 px-5 py-6 xl:flex-row xl:items-end xl:justify-between sm:px-6">
              <div>
                <h2 id="users-heading" className="text-lg font-bold">
                  Usuários cadastrados
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Pesquise, filtre e edite usuários. Busca e filtros atuam na
                  página atual.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <div>
                  <label
                    htmlFor="user-search"
                    className="mb-1 block text-xs font-semibold text-slate-600"
                  >
                    Buscar por nome ou e-mail
                  </label>
                  <input
                    id="user-search"
                    type="search"
                    placeholder="Ex.: Mariana ou @exemplo.com"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100 sm:w-64"
                  />
                </div>
                <div>
                  <label
                    htmlFor="role-filter"
                    className="mb-1 block text-xs font-semibold text-slate-600"
                  >
                    Perfil
                  </label>
                  <select
                    id="role-filter"
                    value={roleFilter}
                    onChange={(event) =>
                      setRoleFilter(event.target.value as RoleFilter)
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100 sm:w-48"
                  >
                    {filters.map((filter) => (
                      <option key={filter.value} value={filter.value}>
                        {filter.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {visibleUsers.length > 0 ? (
              <>
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full min-w-190 text-left text-sm">
                    <caption className="sr-only">
                      Usuários cadastrados no sistema
                    </caption>
                    <thead className="border-y border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                      <tr>
                        <th scope="col" className="px-6 py-4">
                          Usuário
                        </th>
                        <th scope="col" className="px-6 py-4">
                          E-mail
                        </th>
                        <th scope="col" className="px-6 py-4">
                          Perfil
                        </th>
                        <th scope="col" className="px-6 py-4">
                          Status
                        </th>
                        <th scope="col" className="px-6 py-4">
                          Ações
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {visibleUsers.map((user) => (
                        <tr key={user.id} className="hover:bg-teal-50/30">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <span
                                aria-hidden="true"
                                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-teal-50 text-xs font-bold text-teal-700"
                              >
                                {initials(user.name)}
                              </span>
                              <div>
                                <span className="font-semibold text-slate-800">
                                  {user.name}
                                </span>
                                <p className="text-xs text-slate-400">
                                  ID: {user.id.slice(0, 8)}...
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-slate-600">
                            {user.email}
                          </td>
                          <td className="px-6 py-4">
                            <UserRoleBadge role={user.role} />
                          </td>
                          <td className="px-6 py-4">
                            <UserStatusBadge active={user.active} />
                          </td>
                          <td className="px-6 py-4">
                            <UserActions user={user} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="divide-y divide-slate-100 md:hidden">
                  {visibleUsers.map((user) => (
                    <article key={user.id} className="space-y-3 px-5 py-5">
                      <div className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-teal-50 text-xs font-bold text-teal-700"
                        >
                          {initials(user.name)}
                        </span>
                        <div className="min-w-0">
                          <h3 className="font-semibold">{user.name}</h3>
                          <p className="break-all text-xs text-slate-500">
                            {user.email}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <UserRoleBadge role={user.role} />
                        <UserStatusBadge active={user.active} />
                      </div>
                      <UserActions user={user} />
                    </article>
                  ))}
                </div>
              </>
            ) : (
              <div className="border-t border-slate-100 px-6 py-12 text-center">
                <p className="font-semibold text-slate-700">
                  Nenhum usuário encontrado.
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  Tente outro nome, e-mail ou perfil.
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-4 rounded-lg border border-teal-700 px-4 py-2 text-sm font-semibold text-teal-700 hover:bg-teal-50"
                >
                  Limpar filtros
                </button>
              </div>
            )}
            <footer
              aria-live="polite"
              className="border-t border-slate-100 px-5 py-4 text-xs text-slate-500 sm:px-6"
            >
              Exibindo <strong>{visibleUsers.length}</strong> de{" "}
              <strong>{totalElements}</strong> usuários no banco (busca na
              página atual).
            </footer>
          </section>
          <div className="mt-5 flex items-center justify-between gap-3 text-sm text-slate-600">
            <span>
              Página {page + 1} de {Math.max(1, totalPages)}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page === 0 || loading}
                onClick={() => setPage(Math.max(0, page - 1))}
                className="rounded-lg border border-slate-300 px-3 py-2 disabled:opacity-40"
              >
                Anterior
              </button>
              <button
                type="button"
                disabled={loading || page + 1 >= totalPages}
                onClick={() => setPage(page + 1)}
                className="rounded-lg border border-slate-300 px-3 py-2 disabled:opacity-40"
              >
                Próxima
              </button>
            </div>
          </div>
          <p className="mt-4 text-xs text-slate-500">
            Na sessão autenticada, os dados são consultados no PostgreSQL. Em
            modo DEV demonstrativo, ficam em memória.
          </p>
        </main>
      </div>
    </div>
  );
}
