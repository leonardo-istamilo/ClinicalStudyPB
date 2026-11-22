import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FeedbackMessage } from "../../../../shared/components/FeedbackMessage";
import { useAuth } from "../../../auth/context/AuthContext";
import { useApiErrorHandler } from "../../../auth/hooks/useApiErrorHandler";
import { useStudies } from "../../context/StudiesContext";
import type { Study } from "../../types";
import { useVisits } from "../../visits/context/VisitsContext";
import { useResults } from "../../visits/results/context/ResultsContext";
import { useScheduling } from "../../visits/scheduling/context/SchedulingContext";
import { HistoryTimeline } from "../components/HistoryTimeline";
import { ParticipantSummary } from "../components/ParticipantSummary";
import { useParticipantHistory } from "../hooks/useParticipantHistory";

// RF15: histórico cronológico de visitas, comparecimento e avaliações de um participante.
export function ParticipantHistoryPage() {
  const { studyId = "", participantId = "" } = useParams();
  const { isDemo } = useAuth();
  const { studies, findStudyById } = useStudies();
  const { getState: getVisitsState, loadVisits } = useVisits();
  const { getState: getSchedulingState, loadScheduledVisits } = useScheduling();
  const { getState: getResultsState, loadResults } = useResults();
  const {
    participant,
    entries,
    summary,
    loading: loadingParticipants,
    error: participantsError,
    reload,
  } = useParticipantHistory(studyId, participantId);
  const handleApiError = useApiErrorHandler();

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

  useEffect(() => {
    const controller = new AbortController();
    void loadScheduledVisits(studyId, controller.signal);
    return () => controller.abort();
  }, [studyId, loadScheduledVisits]);

  // Só visitas realizadas têm resultados. A chave de texto evita refazer a busca a cada
  // renderização (a lista de entradas é recalculada toda vez).
  const performedKey = entries
    .filter((entry) => entry.status === "REALIZADA")
    .map((entry) => entry.scheduledVisitId)
    .join("|");

  useEffect(() => {
    if (!performedKey) return;
    const controller = new AbortController();
    for (const scheduledVisitId of performedKey.split("|")) {
      void loadResults(studyId, scheduledVisitId, controller.signal);
    }
    return () => controller.abort();
  }, [studyId, performedKey, loadResults]);

  const studyTitle = knownStudy?.title ?? fetchedStudy?.title ?? "Estudo";
  const visitsState = getVisitsState(studyId);
  const schedulingState = getSchedulingState(studyId);
  const loading = loadingParticipants || visitsState.loading || schedulingState.loading;
  const loadError = participantsError ?? visitsState.error ?? schedulingState.error;
  const participantsPath = `/studies/${studyId}/participants`;

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-8 lg:py-10">
      <Link to={participantsPath} className="text-sm font-medium text-teal-700 hover:underline">
        ← Voltar para participantes
      </Link>
      <p className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-teal-700">
        Pesquisa / Estudos
      </p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
        Histórico de acompanhamento
      </h1>
      <p className="mt-2 break-words text-sm text-slate-500 sm:text-base">{studyTitle}</p>

      {loadError && (
        <div className="mt-6">
          <FeedbackMessage tone="error">
            <span>{loadError}</span>{" "}
            <button
              type="button"
              onClick={() => {
                reload();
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
      {loading && !loadError && (
        <p role="status" className="mt-6 text-sm text-teal-700">
          Carregando histórico...
        </p>
      )}

      {!loading && !loadError && !participant && (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
          <p className="font-semibold text-slate-700">Participante não encontrado neste estudo.</p>
          <p className="mt-2 text-sm text-slate-500">
            Verifique o endereço ou escolha o participante na lista de participantes incluídos.
          </p>
          <Link
            to={participantsPath}
            className="mt-5 inline-block rounded-xl border border-teal-700 px-5 py-3 text-sm font-semibold text-teal-700 hover:bg-teal-50"
          >
            Ver participantes
          </Link>
        </div>
      )}

      {!loading && !loadError && participant && (
        <div className="mt-6">
          <ParticipantSummary participant={participant} studyTitle={studyTitle} summary={summary} />

          {entries.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
              <p className="font-semibold text-slate-700">
                Nenhuma visita agendada para este participante.
              </p>
              <p className="mt-2 text-sm text-slate-500">
                O histórico mostra as visitas, a situação de comparecimento e as avaliações
                registradas assim que o coordenador agendar a primeira visita.
              </p>
              <Link
                to={`/studies/${studyId}/scheduling`}
                className="mt-5 inline-block rounded-xl border border-teal-700 px-5 py-3 text-sm font-semibold text-teal-700 hover:bg-teal-50"
              >
                Ver agendamentos
              </Link>
            </div>
          ) : (
            <HistoryTimeline
              entries={entries}
              getResultsState={getResultsState}
              onRetryResults={(scheduledVisitId) => void loadResults(studyId, scheduledVisitId)}
            />
          )}
        </div>
      )}

      {isDemo && (
        <p className="mt-6 text-xs leading-relaxed text-slate-500">
          Sessão demonstrativa: os agendamentos e os resultados ficam somente em memória e voltam
          ao original ao atualizar a página.
        </p>
      )}
    </main>
  );
}