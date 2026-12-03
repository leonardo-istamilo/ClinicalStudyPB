import { useEffect, useRef, useState } from "react";
import { ApiHttpError } from "../../../../../shared/api/apiErrors";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { FeedbackMessage } from "../../../../../shared/components/FeedbackMessage";
import { canAccessRole, routePermissions } from "../../../../auth/access";
import { useAuth } from "../../../../auth/context/AuthContext";
import { useApiErrorHandler } from "../../../../auth/hooks/useApiErrorHandler";
import { useStudies } from "../../../context/StudiesContext";
import type { Study } from "../../../types";
import { useVisits } from "../../context/VisitsContext";
import { VisitAttendanceCell } from "../components/VisitAttendanceCell";
import { RescheduleRequestDialog } from "../components/RescheduleRequestDialog";
import { useVisitAttendance } from "../hooks/useVisitAttendance";
import {
  processRescheduleRequest,
  type RescheduleDecision,
  type RescheduleRequestResponse,
} from "../services/visitAttendanceApi";
import { StudySelect } from "../components/StudySelect";
import { ScheduledVisitStatusBadge } from "../components/ScheduledVisitStatusBadge";
import { rowAccent } from "../components/statusStyles";
import {
  VisitStatusDialog,
  type VisitStatusTarget,
} from "../components/VisitStatusDialog";
import { useScheduling } from "../context/SchedulingContext";
import { useSchedulableParticipants } from "../hooks/useSchedulableParticipants";
import {
  formatDateTime,
  getAllowedStatusTargets,
  statusActionLabels,
  statusLabels,
  type ScheduledVisit,
} from "../types";

export function StudySchedulingPage() {
  const { studyId = "" } = useParams();
  return <StudySchedulingContent key={studyId} studyId={studyId} />;
}

function StudySchedulingContent({ studyId }: { studyId: string }) {
  const { user, isDemo, token } = useAuth();
  const { studies, findStudyById } = useStudies();
  const { getVisits, getState: getVisitsState, loadVisits } = useVisits();
  const {
    getScheduledVisits,
    getState: getSchedulingState,
    loadScheduledVisits,
    updateVisitStatus,
  } = useScheduling();
  const { participants, reload: reloadParticipants } =
    useSchedulableParticipants(studyId);
  const handleApiError = useApiErrorHandler();
  const navigate = useNavigate();
  const location = useLocation();

  // COORDENADOR agenda; PESQUISADOR apenas consulta.
  const canWrite = canAccessRole(user?.role, routePermissions.schedulingWrite);
  const canReadResults = canAccessRole(
    user?.role,
    routePermissions.resultsRead,
  );
  const canWriteResults = canAccessRole(
    user?.role,
    routePermissions.resultsWrite,
  );
  const canReadHistory = canAccessRole(
    user?.role,
    routePermissions.historyRead,
  );
  // RF13: só o COORDENADOR registra a situação (o backend também exige o perfil).
  const canChangeStatus = canWrite;
  const knownStudy = studies.find((study) => study.id === studyId);
  const isKnown = Boolean(knownStudy);
  const [fetchedStudy, setFetchedStudy] = useState<Study | undefined>();
  // RF13 / #3863: ação em confirmação e mensagem de sucesso da última alteração.
  const [pendingAction, setPendingAction] = useState<{
    visit: ScheduledVisit;
    target: VisitStatusTarget;
  } | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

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

  useEffect(() => {
    const controller = new AbortController();
    void loadScheduledVisits(studyId, controller.signal);
    return () => controller.abort();
  }, [studyId, loadScheduledVisits]);

  const attendance = useVisitAttendance(studyId);
  const [refreshing, setRefreshing] = useState(false);
  const [pendingRequest, setPendingRequest] =
    useState<RescheduleRequestResponse | null>(null);
  // Cancela recargas da lista quando a tela muda de estudo ou é desmontada.
  const refreshController = useRef<AbortController | null>(null);
  useEffect(() => () => refreshController.current?.abort(), []);

  async function refreshAttendance() {
    refreshController.current?.abort();
    const controller = new AbortController();
    refreshController.current = controller;
    reloadParticipants();
    // Oculta dados do RF19 enquanto agendamentos são atualizados, evitando exibir a confirmação antiga.
    setRefreshing(true);
    attendance.reload();
    try {
      await loadScheduledVisits(studyId, controller.signal);
    } finally {
      if (!controller.signal.aborted) setRefreshing(false);
    }
  }

  const studyTitle = knownStudy?.title ?? fetchedStudy?.title ?? "Estudo";
  const plannedVisits = getVisits(studyId);
  const visitsState = getVisitsState(studyId);
  const schedulingState = getSchedulingState(studyId);
  const loading = visitsState.loading || schedulingState.loading;
  const error = visitsState.error ?? schedulingState.error;
  const scheduled = [...getScheduledVisits(studyId)].sort(
    (a, b) =>
      new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime(),
  );

  const pendingVisit = pendingRequest
    ? scheduled.find((item) => item.id === pendingRequest.scheduledVisitId)
    : undefined;
  const pendingParticipant = pendingRequest
    ? participants.find((item) => item.id === pendingRequest.participantId)
    : undefined;

  async function handleProcessReschedule(
    decision: RescheduleDecision,
    decisionNote: string,
  ) {
    if (!pendingRequest || !token || isDemo || !canWrite) {
      throw new Error("Sem permissão para processar solicitações.");
    }
    try {
      const processed = await processRescheduleRequest(
        token,
        studyId,
        pendingRequest.id,
        decision,
        decisionNote,
      );
      await refreshAttendance();
      setStatusNotice(
        processed.status === "APROVADA"
          ? "Reagendamento aprovado com sucesso."
          : "Solicitação de reagendamento rejeitada com sucesso.",
      );
      setPendingRequest(null);
    } catch (cause) {
      if (
        cause instanceof ApiHttpError &&
        [404, 409, 422].includes(cause.status)
      ) {
        void refreshAttendance();
      }
      throw cause;
    }
  }

  const noticeValue = (location.state as { notice?: unknown } | null)?.notice;
  const notice = typeof noticeValue === "string" ? noticeValue : undefined;

  function describeVisit(item: ScheduledVisit) {
    const participant = participants.find(
      (p) => p.id === item.includedParticipantId,
    );
    const visit = plannedVisits.find((v) => v.id === item.plannedVisitId);
    return {
      participantName: participant?.name ?? "Participante",
      visitName: visit?.name ?? item.plannedVisitName ?? "Visita",
    };
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8 lg:py-10">
      <Link
        to="/studies"
        className="text-sm font-medium text-teal-700 hover:underline"
      >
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
          <p className="mt-2 wrap-break-word text-sm text-slate-500 sm:text-base">
            {studyTitle}
          </p>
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

      {!isDemo && (
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={refreshing || attendance.loading}
            onClick={() => void refreshAttendance()}
            className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Atualizar agendamentos e solicitações
          </button>
          {(refreshing || attendance.loading) && (
            <span className="text-xs text-slate-500" aria-live="polite">
              Atualizando RF19...
            </span>
          )}
        </div>
      )}
      {!error && attendance.error && (
        <div className="mt-4">
          <FeedbackMessage tone="error">
            Não foi possível consultar confirmações e reagendamentos:{" "}
            {attendance.error}{" "}
            <button
              type="button"
              onClick={() => void refreshAttendance()}
              className="font-semibold underline"
            >
              Tentar consultar RF19 novamente
            </button>
          </FeedbackMessage>
        </div>
      )}

      {statusNotice && (
        <div className="mt-6">
          <FeedbackMessage
            tone="success"
            onDismiss={() => setStatusNotice(null)}
          >
            {statusNotice}
          </FeedbackMessage>
        </div>
      )}
      {!statusNotice && notice && (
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

      {!canWrite && (
        <p className="mt-6 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
          Você pode consultar os agendamentos. O agendamento é feito pelo
          coordenador.
        </p>
      )}

      {error && (
        <div className="mt-6">
          <FeedbackMessage tone="error">
            <span>{error}</span>{" "}
            <button
              type="button"
              onClick={() => {
                void loadVisits(studyId);
                void loadScheduledVisits(studyId);
              }}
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
          <table className="w-full min-w-5xl text-left text-sm">
            <thead className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-400">
              <tr>
                <th scope="col" className="px-5 py-3">
                  Participante
                </th>
                <th scope="col" className="px-5 py-3">
                  Visita
                </th>
                <th scope="col" className="px-5 py-3">
                  Data e horário
                </th>
                <th scope="col" className="px-5 py-3">
                  Situação
                </th>
                <th scope="col" className="px-5 py-3">
                  Confirmação e reagendamento
                </th>
                {canChangeStatus && (
                  <th scope="col" className="px-5 py-3">
                    Ações
                  </th>
                )}

                {canReadResults && (
                  <th scope="col" className="px-5 py-3">
                    Resultados
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {scheduled.map((item) => {
                const { participantName, visitName } = describeVisit(item);
                const participant = participants.find(
                  (p) => p.id === item.includedParticipantId,
                );
                // RF16: ao retirar o participante o servidor cancela as visitas AGENDADA; a tela já
                // mostra assim (e sem ações) mesmo antes de a lista ser recarregada.
                const status =
                  participant?.withdrawnAt && item.status === "AGENDADA"
                    ? "CANCELADA"
                    : item.status;
                const targets = getAllowedStatusTargets(status);
                return (
                  <tr key={item.id} className={rowAccent[status]}>
                    <td className="px-5 py-4 font-medium">
                      {canReadHistory ? (
                        <Link
                          to={`/studies/${studyId}/participants/${item.includedParticipantId}/history`}
                          className="text-teal-700 hover:underline"
                        >
                          {participantName}
                        </Link>
                      ) : (
                        participantName
                      )}
                      {participant?.code && (
                        <span className="ml-2 text-xs font-normal text-slate-400">
                          {participant.code}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4">{visitName}</td>
                    <td className="px-5 py-4">
                      {formatDateTime(item.scheduledAt)}
                    </td>
                    <td className="px-5 py-4">
                      <ScheduledVisitStatusBadge status={status} />
                    </td>
                    <td className="px-5 py-4 align-top">
                      <VisitAttendanceCell
                        confirmation={attendance.confirmations.find(
                          (c) => c.scheduledVisitId === item.id,
                        )}
                        requests={attendance.requests.filter(
                          (r) => r.scheduledVisitId === item.id,
                        )}
                        ready={attendance.ready && !refreshing}
                        loading={attendance.loading || refreshing}
                        demo={isDemo}
                        canProcess={canWrite && !isDemo && Boolean(token)}
                        onProcess={(request) => {
                          setStatusNotice(null);
                          setPendingRequest(request);
                        }}
                      />
                    </td>
                    {canChangeStatus && (
                      <td className="px-5 py-4">
                        {targets.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {targets.map((target) => (
                              <button
                                key={target}
                                type="button"
                                onClick={() =>
                                  setPendingAction({
                                    visit: item,
                                    target: target as VisitStatusTarget,
                                  })
                                }
                                aria-label={`${statusActionLabels[target as VisitStatusTarget]}: ${visitName} de ${participantName}`}
                                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-teal-300 ${
                                  target === "CANCELADA"
                                    ? "border-red-200 text-red-700 hover:bg-red-50"
                                    : "border-slate-300 text-slate-700 hover:bg-slate-50"
                                }`}
                              >
                                {
                                  statusActionLabels[
                                    target as VisitStatusTarget
                                  ]
                                }
                              </button>
                            ))}
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">
                            Situação final
                          </span>
                        )}
                      </td>
                    )}

                    {canReadResults && (
                      <td className="px-5 py-4">
                        {item.status === "REALIZADA" ? (
                          <div className="flex flex-wrap gap-2">
                            <Link
                              to={`/studies/${studyId}/results?scheduledVisitId=${item.id}`}
                              aria-label={`Ver resultados: ${visitName} de ${participantName}`}
                              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              Ver resultados
                            </Link>
                            {canWriteResults && (
                              <Link
                                to={`/studies/${studyId}/results/new?scheduledVisitId=${item.id}`}
                                aria-label={`Registrar resultado: ${visitName} de ${participantName}`}
                                className="rounded-lg border border-teal-200 px-3 py-1.5 text-xs font-semibold text-teal-700 hover:bg-teal-50"
                              >
                                Registrar resultado
                              </Link>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {!loading && !error && scheduled.length === 0 && (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
          <p className="font-semibold text-slate-700">
            Nenhuma visita agendada neste estudo.
          </p>
          {canWrite && (
            <p className="mt-2 text-sm text-slate-500">
              Use "+ Agendar visita" para marcar a primeira.
            </p>
          )}
          {plannedVisits.length === 0 && (
            <p className="mt-2 text-sm text-slate-500">
              Antes, o pesquisador precisa cadastrar as visitas previstas do
              protocolo.
            </p>
          )}
        </div>
      )}

      <p className="mt-6 text-xs leading-relaxed text-slate-500">
        {isDemo
          ? "Sessão demonstrativa: os agendamentos e as alterações de situação ficam somente em memória e somem ao atualizar a página."
          : "Os agendamentos e as situações das visitas são gravados na API e permanecem após atualizar a página."}
      </p>

      {pendingRequest && (
        <RescheduleRequestDialog
          request={pendingRequest}
          participantName={
            pendingParticipant?.name ?? pendingRequest.participantCode
          }
          visitName={pendingRequest.plannedVisitName}
          currentScheduledAt={
            pendingVisit?.scheduledAt ?? pendingRequest.currentScheduledAt
          }
          canApprove={
            pendingVisit?.status === "AGENDADA" &&
            !pendingParticipant?.withdrawnAt
          }
          onClose={() => setPendingRequest(null)}
          onProcess={handleProcessReschedule}
        />
      )}

      {pendingAction && (
        <VisitStatusDialog
          {...describeVisit(pendingAction.visit)}
          scheduledAt={pendingAction.visit.scheduledAt}
          target={pendingAction.target}
          demo={isDemo}
          onConfirm={async () => {
            try {
              await updateVisitStatus(
                studyId,
                pendingAction.visit.id,
                pendingAction.target,
              );
            } catch (err) {
              // Ex.: 409 porque outro usuário já registrou a situação. Atualiza a lista com o que está salvo.
              if (!isDemo) void loadScheduledVisits(studyId);
              throw err;
            }
          }}
          onSuccess={() => {
            const { participantName, visitName } = describeVisit(
              pendingAction.visit,
            );
            setStatusNotice(
              `${visitName} de ${participantName} registrada como ${statusLabels[pendingAction.target].toLowerCase()}.`,
            );
            setPendingAction(null);
          }}
          onClose={() => setPendingAction(null)}
        />
      )}
    </main>
  );
}
