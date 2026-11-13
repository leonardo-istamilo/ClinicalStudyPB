import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { FeedbackMessage } from "../../../../../shared/components/FeedbackMessage";
import { canAccessRole, routePermissions } from "../../../../auth/access";
import { useAuth } from "../../../../auth/context/AuthContext";
import { useApiErrorHandler } from "../../../../auth/hooks/useApiErrorHandler";
import { useStudies } from "../../../context/StudiesContext";
import type { Study } from "../../../types";
import { useVisits } from "../../context/VisitsContext";
import { StudySelect } from "../components/StudySelect";
import { ScheduledVisitStatusBadge } from "../components/ScheduledVisitStatusBadge";
import { useScheduling } from "../context/SchedulingContext";
import { useSchedulableParticipants } from "../hooks/useSchedulableParticipants";
import { formatDateTime } from "../types";

export function StudySchedulingPage() {
  const { studyId = "" } = useParams();
  const { user, isDemo } = useAuth();
  const { studies, findStudyById } = useStudies();
  const { getVisits, getState, loadVisits } = useVisits();
  const { getScheduledVisits } = useScheduling();
  const { participants } = useSchedulableParticipants(studyId);
  const handleApiError = useApiErrorHandler();
  const navigate = useNavigate();
  const location = useLocation();

  // COORDENADOR agenda; PESQUISADOR apenas consulta.
  const canWrite = canAccessRole(user?.role, routePermissions.schedulingWrite);
  const knownStudy = studies.find((study) => study.id === studyId);
  const isKnown = Boolean(knownStudy);
  const [fetchedStudy, setFetchedStudy] = useState<Study | undefined>();

  useEffect(() => {
    if (!studyId || isKnown) return;
    let active = true;
    findStudyById(studyId)
      .then((result) => {
        if (active) setFetchedStudy(result);
      })
      .catch((err: unknown) => {
        if (active) handleApiError(err);
      });
    return () => {
      active = false;
    };
  }, [studyId, isKnown, findStudyById, handleApiError]);

  useEffect(() => {
    const controller = new AbortController();
    void loadVisits(studyId, controller.signal);
    return () => controller.abort();
  }, [studyId, loadVisits]);

  const studyTitle = knownStudy?.title ?? fetchedStudy?.title ?? "Estudo";
  const plannedVisits = getVisits(studyId);
  const { loading, error } = getState(studyId);
  const scheduled = [...getScheduledVisits(studyId)].sort(
    (a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime(),
  );

  const noticeValue = (location.state as { notice?: unknown } | null)?.notice;
  const notice = typeof noticeValue === "string" ? noticeValue : undefined;

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-8 lg:py-10">
      <Link to="/studies" className="text-sm font-medium text-teal-700 hover:underline">
        ← Voltar para estudos
      </Link>
      <p className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-teal-700">
        Pesquisa / Estudos
      </p>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-5">
        <div className="min-w-0">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Agendamentos
          </h1>
          <p className="mt-2 break-words text-sm text-slate-500 sm:text-base">{studyTitle}</p>
        </div>
        {canWrite && (
          <Link
            to={`/studies/${studyId}/scheduling/new`}
            className="inline-flex items-center rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800"
          >
            + Agendar visita
          </Link>
        )}
      </div>

      <div className="mt-6 max-w-xl">
        <StudySelect
          studies={
            studies.some((study) => study.id === studyId)
              ? studies
              : [...studies, { id: studyId, title: studyTitle }]
          }
          value={studyId}
          onChange={(next) => navigate(`/studies/${next}/scheduling`)}
        />
      </div>

      {notice && (
        <div className="mt-6">
          <FeedbackMessage
            tone="success"
            onDismiss={() =>
              navigate(`${location.pathname}${location.search}${location.hash}`, {
                replace: true,
                state: null,
              })
            }
          >
            {notice}
          </FeedbackMessage>
        </div>
      )}

      {!canWrite && (
        <p className="mt-6 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
          Você pode consultar os agendamentos. O agendamento é feito pelo coordenador.
        </p>
      )}

      {error && (
        <div className="mt-6">
          <FeedbackMessage tone="error">
            <span>{error}</span>{" "}
            <button
              type="button"
              onClick={() => void loadVisits(studyId)}
              className="ml-2 font-semibold underline"
            >
              Tentar novamente
            </button>
          </FeedbackMessage>
        </div>
      )}
      {loading && (
        <p role="status" className="mt-6 text-sm text-teal-700">
          Carregando agendamentos...
        </p>
      )}

      {!loading && !error && scheduled.length > 0 && (
        <div className="mt-8 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-400">
              <tr>
                <th scope="col" className="px-5 py-3">Participante</th>
                <th scope="col" className="px-5 py-3">Visita</th>
                <th scope="col" className="px-5 py-3">Data e horário</th>
                <th scope="col" className="px-5 py-3">Situação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {scheduled.map((item) => {
                const participant = participants.find((p) => p.id === item.includedParticipantId);
                const visit = plannedVisits.find((v) => v.id === item.plannedVisitId);
                return (
                  <tr key={item.id}>
                    <td className="px-5 py-4 font-medium text-slate-800">
                      {participant?.name ?? "Participante"}
                      {participant?.code && (
                        <span className="ml-2 text-xs font-normal text-slate-400">
                          {participant.code}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-slate-700">{visit?.name ?? "Visita"}</td>
                    <td className="px-5 py-4 text-slate-700">{formatDateTime(item.scheduledAt)}</td>
                    <td className="px-5 py-4">
                      <ScheduledVisitStatusBadge status={item.status} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {!loading && !error && scheduled.length === 0 && (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
          <p className="font-semibold text-slate-700">Nenhuma visita agendada neste estudo.</p>
          {canWrite && (
            <p className="mt-2 text-sm text-slate-500">
              Use "+ Agendar visita" para marcar a primeira.
            </p>
          )}
          {plannedVisits.length === 0 && (
            <p className="mt-2 text-sm text-slate-500">
              Antes, o pesquisador precisa cadastrar as visitas previstas do protocolo.
            </p>
          )}
        </div>
      )}

      <p className="mt-6 text-xs leading-relaxed text-slate-500">
        {isDemo ? "Sessão demonstrativa: " : "Nesta versão da interface "}
        os agendamentos ficam somente em memória e somem ao atualizar a página. A gravação na API
        será integrada na task #3841.
      </p>
    </main>
  );
}
