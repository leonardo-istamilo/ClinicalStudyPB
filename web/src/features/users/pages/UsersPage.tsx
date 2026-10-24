import { useState } from "react";
import { Brand } from "../../../shared/components/Brand";
import { UserRoleBadge, UserStatusBadge } from "../components/UserBadges";
import { mockUsers } from "../data/mockUsers";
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
  // Ações visuais preparadas para a Task #3277 (formulário/edição).
  // Não aparentam executar alterações que ainda não existem.
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        disabled
        aria-label={`Editar ${user.name} (em desenvolvimento)`}
        title="Edição de usuários será implementada na Task #3277"
        className="cursor-not-allowed rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-400"
      >
        Editar
      </button>
    </div>
  );
}

export function UsersPage() {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("TODOS");

  const term = normalize(search);
  const visibleUsers = mockUsers.filter((user) => {
    const matchesRole = roleFilter === "TODOS" || user.role === roleFilter;
    const matchesSearch =
      !term || normalize(`${user.name} ${user.email}`).includes(term);
    return matchesRole && matchesSearch;
  });

  const activeCount = mockUsers.filter((user) => user.active).length;
  const adminCount = mockUsers.filter((user) => user.role === "ADMIN").length;

  function clearFilters() {
    setSearch("");
    setRoleFilter("TODOS");
  }

  return (
    <div className="flex min-h-screen bg-[#f5f8fa] text-slate-800">
      <aside className="hidden w-64 shrink-0 flex-col bg-linear-to-b from-[#06454e] to-[#08736d] px-5 py-8 text-white lg:flex">
        <Brand light />
        <p className="mt-12 px-3 text-xs font-semibold uppercase tracking-[0.18em] text-teal-100/75">
          Painel de controle
        </p>
        <div
          aria-current="page"
          className="mt-4 rounded-xl bg-white/15 px-4 py-3 text-sm font-semibold"
        >
          Gerenciar usuários
        </div>
        <div className="mt-3 rounded-xl px-4 py-3 text-sm text-white/55">
          Estudos clínicos <span className="text-xs">(em breve)</span>
        </div>
        <div className="mt-3 rounded-xl px-4 py-3 text-sm text-white/55">
          Relatórios <span className="text-xs">(em breve)</span>
        </div>
        <div className="mt-auto border-t border-white/15 pt-6 text-xs leading-relaxed text-teal-100">
          Prévia para desenvolvimento — Task #3276. A autenticação e os perfis
          ainda não estão integrados.
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="flex min-h-20 items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 sm:px-8">
          <div>
            <div className="lg:hidden">
              <Brand />
            </div>
            <p className="hidden text-sm text-slate-500 lg:block">
              Painel / <strong className="text-slate-700">Usuários</strong>
            </p>
          </div>
          <span className="rounded-full bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800">
            Dados demonstrativos
          </span>
        </header>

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
                Visualize usuários e seus perfis de acesso ao ClinicalStudyPB.
              </p>
            </div>
            <button
              type="button"
              disabled
              title="Cadastro será implementado na Task #3277"
              className="cursor-not-allowed rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white opacity-60"
            >
              + Novo usuário (em breve)
            </button>
          </div>

          <section
            aria-label="Resumo dos usuários"
            className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
          >
            <MetricCard
              title="Total de usuários"
              value={mockUsers.length}
              symbol="●"
            />
            <MetricCard
              title="Usuários ativos"
              value={activeCount}
              symbol="✓"
            />
            <MetricCard title="Administradores" value={adminCount} symbol="◆" />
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
                  Pesquisar e filtrar os registros demonstrativos.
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
                      Usuários cadastrados no sistema — dados fictícios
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
                                  ID #{String(user.id).padStart(3, "0")}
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
              <strong>{mockUsers.length}</strong> usuários — dados fictícios.
            </footer>
          </section>
          <p className="mt-5 text-xs leading-relaxed text-slate-500">
            Prévia da Task #3276: cadastro/edição (#3277), API (#3278) e
            autenticação/controle de acesso (#3289/#3297) serão integrados
            posteriormente.
          </p>
        </main>
      </div>
    </div>
  );
}
