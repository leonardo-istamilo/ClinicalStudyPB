import { useState } from "react";
import { StudyStatusBadge } from "../components/StudyBadges";
import { StudyStatusDialog } from "../components/StudyStatusDialog";
import { studyStatusLabels } from "../studyStatus";
import { useStudies } from "../context/StudiesContext";
import { FeedbackMessage } from "../../../shared/components/FeedbackMessage";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { canAccessRole, routePermissions } from "../../auth/access";
import { useAuth } from "../../auth/context/AuthContext";
import type { Study, StudyStatus } from "../types";

type StatusFilter = StudyStatus | "TODOS";

const filters: { value: StatusFilter; label: string }[] = [
  { value: "TODOS", label: "Todos os status" },
  ...(Object.keys(studyStatusLabels) as StudyStatus[]).map((value) => ({
    value,
    label: studyStatusLabels[value],
  })),
];

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function formatDate(iso: string): string {
  const [year, month, day] = iso.split("-");
  return `${day}/${month}/${year}`;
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

function StudyActions({
  study,
  canEdit,
  canChangeStatus,
  canViewCriteria,
  canViewVisits,
  canViewScheduling,
  canViewParticipants,
  onOpenStatus,
}: {
  study: Study;
  canEdit: boolean;
  canChangeStatus: boolean;
  canViewCriteria: boolean;
  canViewVisits: boolean;
  canViewScheduling: boolean;
  canViewParticipants: boolean;
  onOpenStatus: (id: string) => void;
}) {
  const { user } = useAuth();
  const canManage = canEdit && (user?.role === "ADMIN" || study.responsible.id === user?.id);
  if (!canEdit && !canChangeStatus && !canViewCriteria && !canViewVisits && !canViewScheduling && !canViewParticipants) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {canViewCriteria && (
        <Link
          to={`/studies/${study.id}/criteria`}
          aria-label={`Critérios de ${study.title}`}
          className="inline-flex rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          Critérios
        </Link>
      )}

      {canViewVisits && (
        <Link
          to={`/studies/${study.id}/visits`}
          aria-label={`Visitas de ${study.title}`}
          className="inline-flex rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          Visitas
        </Link>
      )}

      {canViewScheduling && (
        <Link
          to={`/studies/${study.id}/scheduling`}
          aria-label={`Agendamentos de ${study.title}`}
          className="inline-flex rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          Agendamentos
        </Link>
      )}

      {canViewParticipants && (
        <Link
          to={`/studies/${study.id}/participants`}
          aria-label={`Participantes de ${study.title}`}
          className="inline-flex rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          Participantes
        </Link>
      )}

      {canManage && (
        <Link to={`/studies/${study.id}/team`} aria-label={`Equipe de ${study.title}`}
          className="inline-flex rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
          Equipe
        </Link>
      )}
      {canManage && (
        <Link
          to={`/studies/${study.id}/edit`}
          aria-label={`Editar ${study.title}`}
          className="inline-flex rounded-lg border border-teal-200 px-3 py-2 text-xs font-semibold text-teal-700 hover:bg-teal-50"
        >
          Editar
        </Link>
      )}

      {canChangeStatus && (
        <button
          type="button"
          onClick={() => onOpenStatus(study.id)}
          aria-label={`Alterar estado de ${study.title}`}
          className="inline-flex rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          Alterar estado
        </button>
      )}
    </div>
  );
}

export function StudiesPage() {
  const {
    studies,
    loading,
    error,
    refreshStudies,
    changeStudyStatus,
    page,
    setPage,
    totalElements,
    totalPages,
  } = useStudies();
  const { user, isDemo } = useAuth();

  const canEdit = canAccessRole(user?.role, routePermissions.studiesWrite);
  const canChangeStatus = canAccessRole(
    user?.role,
    routePermissions.studiesStatusWrite,
  );
  const canViewCriteria = canAccessRole(
    user?.role,
    routePermissions.criteriaRead,
  );
  const canViewVisits = canAccessRole(
    user?.role, 
    routePermissions.visitsRead
  );
  const canViewParticipants = canAccessRole(
    user?.role,
    routePermissions.withdrawalRead,
  );
  const canViewScheduling = canAccessRole(
    user?.role,
    routePermissions.schedulingRead,
  );
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("TODOS");
  const [editingStatusId, setEditingStatusId] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const noticeValue = (location.state as { notice?: unknown } | null)?.notice;
  const notice = typeof noticeValue === "string" ? noticeValue : undefined;
  const term = normalize(search);
  const editingStatusStudy = studies.find(
    (study) => study.id === editingStatusId,
  );
  const visibleStudies = studies.filter((study) => {
    const matchesStatus =
      statusFilter === "TODOS" || study.status === statusFilter;
    const matchesSearch =
      !term ||
      normalize(`${study.title} ${study.responsible.name}`).includes(term);
    return matchesStatus && matchesSearch;
  });

  const recruitingCount = studies.filter(
    (study) => study.status === "RECRUTAMENTO",
  ).length;
  const participantsLimit = studies.reduce(
    (sum, study) => sum + study.participantLimit,
    0,
  );

  function clearFilters() {
    setSearch("");
    setStatusFilter("TODOS");
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8 lg:py-10">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-700">
        Pesquisa
      </p>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-5">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Estudos clínicos
          </h1>
          <p className="mt-2 text-sm text-slate-500 sm:text-base">
            Consulte os protocolos de pesquisa cadastrados no ClinicalStudyPB.
          </p>
        </div>
        {canEdit && (
          <Link
            to="/studies/new"
            className="inline-flex items-center rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800"
          >
            + Novo estudo
          </Link>
        )}
      </div>

      {(notice || statusNotice) && (
        <div className="mt-6">
          <FeedbackMessage
            tone="success"
            onDismiss={() => {
              setStatusNotice(null);
              navigate(
                `${location.pathname}${location.search}${location.hash}`,
                {
                  replace: true,
                  state: null,
                },
              );
            }}
          >
            {statusNotice ?? notice}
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
            onClick={() => void refreshStudies()}
            className="ml-3 font-semibold underline"
          >
            Tentar novamente
          </button>
        </div>
      )}
      {loading && (
        <p role="status" className="mt-5 text-sm text-teal-700">
          Carregando estudos...
        </p>
      )}

      <section
        aria-label="Resumo dos estudos"
        className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
      >
        <MetricCard title="Total de estudos" value={totalElements} symbol="●" />
        <MetricCard
          title="Em recrutamento nesta página"
          value={recruitingCount}
          symbol="✓"
        />
        <MetricCard
          title="Limite de participantes nesta página"
          value={participantsLimit}
          symbol="◆"
        />
      </section>

      <section
        aria-labelledby="studies-heading"
        className="mt-7 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
      >
        <div className="flex flex-col gap-5 px-5 py-6 xl:flex-row xl:items-end xl:justify-between sm:px-6">
          <div>
            <h2 id="studies-heading" className="text-lg font-bold">
              Estudos cadastrados
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Pesquise e filtre os estudos exibidos na página atual.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div>
              <label
                htmlFor="study-search"
                className="mb-1 block text-xs font-semibold text-slate-600"
              >
                Buscar por título ou responsável
              </label>
              <input
                id="study-search"
                type="search"
                placeholder="Ex.: vacina ou Mariana"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100 sm:w-64"
              />
            </div>
            <div>
              <label
                htmlFor="status-filter"
                className="mb-1 block text-xs font-semibold text-slate-600"
              >
                Status
              </label>
              <select
                id="status-filter"
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value as StatusFilter)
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

        {visibleStudies.length > 0 ? (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-190 text-left text-sm">
                <caption className="sr-only">
                  Estudos clínicos cadastrados
                </caption>
                <thead className="border-y border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th scope="col" className="px-6 py-4">
                      Estudo
                    </th>
                    <th scope="col" className="px-6 py-4">
                      Responsável
                    </th>
                    <th scope="col" className="px-6 py-4">
                      Status
                    </th>
                    <th scope="col" className="px-6 py-4">
                      Período
                    </th>
                    <th scope="col" className="px-6 py-4">
                      Limite
                    </th>
                    <th scope="col" className="px-6 py-4">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visibleStudies.map((study) => (
                    <tr key={study.id} className="hover:bg-teal-50/30">
                      <td className="max-w-sm px-6 py-4">
                        <span className="font-semibold text-slate-800">
                          {study.title}
                        </span>
                        <p className="mt-0.5 line-clamp-2 text-xs text-slate-400">
                          {study.objective}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {study.responsible.name}
                      </td>
                      <td className="px-6 py-4">
                        <StudyStatusBadge status={study.status} />
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                        {formatDate(study.startDate)} a{" "}
                        {formatDate(study.endDate)}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {study.participantLimit}
                      </td>
                      <td className="px-6 py-4">
                        <StudyActions
                          study={study}
                          canEdit={canEdit}
                          canChangeStatus={canChangeStatus}
                          canViewCriteria={canViewCriteria}
                          canViewVisits={canViewVisits}
                          canViewScheduling={canViewScheduling}
                          canViewParticipants={canViewParticipants}
                          onOpenStatus={setEditingStatusId}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-slate-100 md:hidden">
              {visibleStudies.map((study) => (
                <article key={study.id} className="space-y-3 px-5 py-5">
                  <div>
                    <h3 className="font-semibold">{study.title}</h3>
                    <p className="text-xs text-slate-500">
                      {study.responsible.name}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {study.objective}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StudyStatusBadge status={study.status} />
                    <span className="text-xs text-slate-500">
                      {formatDate(study.startDate)} a{" "}
                      {formatDate(study.endDate)} · limite{" "}
                      {study.participantLimit}
                    </span>
                  </div>
                  <StudyActions
                    study={study}
                    canEdit={canEdit}
                    canChangeStatus={canChangeStatus}
                    canViewCriteria={canViewCriteria}
                    canViewVisits={canViewVisits}
                    canViewScheduling={canViewScheduling}
                          canViewParticipants={canViewParticipants}
                    onOpenStatus={setEditingStatusId}
                  />
                </article>
              ))}
            </div>
          </>
        ) : (
          <div className="border-t border-slate-100 px-6 py-12 text-center">
            <p className="font-semibold text-slate-700">
              Nenhum estudo encontrado.
            </p>
            <p className="mt-2 text-sm text-slate-500">
              Tente outro título, responsável ou status.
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
          Exibindo <strong>{visibleStudies.length}</strong> de{" "}
          <strong>{totalElements}</strong> estudos.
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
      {editingStatusStudy && (
        <StudyStatusDialog
          key={`${editingStatusStudy.id}:${editingStatusStudy.status}`}
          study={editingStatusStudy}
          demo={isDemo}
          onClose={() => setEditingStatusId(null)}
          onConfirm={(target) =>
            changeStudyStatus(editingStatusStudy.id, target)
          }
          onSuccess={(target) => {
            setStatusNotice(
              `Estado de "${editingStatusStudy.title}" alterado para ${studyStatusLabels[target]}.`,
            );
            setEditingStatusId(null);
          }}
        />
      )}
      <p className="mt-4 text-xs text-slate-500">
        Na sessão autenticada, os dados são consultados no PostgreSQL. Em modo
        DEV demonstrativo, ficam em memória.
      </p>
    </main>
  );
}
