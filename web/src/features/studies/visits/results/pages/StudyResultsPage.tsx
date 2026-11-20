import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { FeedbackMessage } from "../../../../../shared/components/FeedbackMessage";
import { canAccessRole, routePermissions } from "../../../../auth/access";
import { useAuth } from "../../../../auth/context/AuthContext";
import { useApiErrorHandler } from "../../../../auth/hooks/useApiErrorHandler";
import { useStudies } from "../../../context/StudiesContext";
import type { Study } from "../../../types";
import { useVisits } from "../../context/VisitsContext";
import { useScheduling } from "../../scheduling/context/SchedulingContext";
import { formatDateTime } from "../../scheduling/types";
import { inputClass } from "../../components/FormStyles";
import { useResults } from "../context/ResultsContext";
import { useRealizedVisits } from "../hooks/useRealizedVisits";

// Consulta dos resultados registrados, por visita agendada realizada (RF14).
export function StudyResultsPage() {
  const { studyId = "" } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, isDemo } = useAuth();
  const { getState: getVisitsState, loadVisits } = useVisits();
  const { getState: getSchedulingState, loadScheduledVisits } = useScheduling();
  const { getResults, getState: getResultsState, loadResults } = useResults();
  const { studies, findStudyById } = useStudies();
  const {
    options: realizedVisits,
    loading: loadingParticipants,
    error: participantsError,
    reload,
  } = useRealizedVisits(studyId);
  const handleApiError = useApiErrorHandler();

  // Somente PESQUISADOR registra; COORDENADOR apenas consulta.
  const canWrite = canAccessRole(user?.role, routePermissions.resultsWrite);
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

  const selectedId = searchParams.get("scheduledVisitId") ?? "";
  const selected = realizedVisits.find((visit) => visit.id === selectedId);
  // O efeito depende só do id (texto): `selected` é um objeto novo a cada renderização
  // e, nas dependências, faria o efeito rodar sem parar e cancelar a própria requisição.
  const selectedVisitId = selected?.id ?? "";

  // Busca os resultados da visita escolhida sempre que a escolha muda.
  useEffect(() => {
    if (!selectedVisitId) return;
    const controller = new AbortController();
    void loadResults(studyId, selectedVisitId, controller.signal);
    return () => controller.abort();
  }, [studyId, selectedVisitId, loadResults]);

  const studyTitle = knownStudy?.title ?? fetchedStudy?.title ?? "Estudo";
  const visitsState = getVisitsState(studyId);
  const schedulingState = getSchedulingState(studyId);
  const loading = loadingParticipants || visitsState.loading || schedulingState.loading;
  const loadError = participantsError ?? visitsState.error ?? schedulingState.error;
  const results = selected ? getResults(selected.id) : [];
  const resultsState = selected ? getResultsState(selected.id) : { loading: false, error: null };

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-8 lg:py-10">
      <Link
        to={`/studies/${studyId}/scheduling`}
        className="text-sm font-medium text-teal-700 hover:underline"
      >
        ← Voltar para agendamentos
      </Link>
      <p className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-teal-700">
        Pesquisa / Estudos
      </p>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-5">
        <div className="min-w-0">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Resultados de avaliações
          </h1>
          <p className="mt-2 break-words text-sm text-slate-500 sm:text-base">{studyTitle}</p>
        </div>
        {canWrite && (
          <Link
            to={`/studies/${studyId}/results/new${selected ? `?scheduledVisitId=${selected.id}` : ""}`}
            className="inline-flex items-center rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800"
          >
            + Registrar resultado
          </Link>
        )}
      </div>

      {!canWrite && (
        <p className="mt-6 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
          Você pode consultar os resultados. O registro é feito pelo pesquisador.
        </p>
      )}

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
          Carregando visitas realizadas...
        </p>
      )}

      {!loading && !loadError && realizedVisits.length === 0 && (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
          <p className="font-semibold text-slate-700">Nenhuma visita realizada neste estudo.</p>
          <p className="mt-2 text-sm text-slate-500">
            Os resultados ficam disponíveis depois que uma visita agendada é registrada como
            realizada.
          </p>
        </div>
      )}

      {!loading && !loadError && realizedVisits.length > 0 && (
        <>
          <div className="mt-6 max-w-xl">
            <label htmlFor="resultsVisit" className="mb-1 block text-sm font-semibold text-slate-700">
              Visita realizada
            </label>
            <select
              id="resultsVisit"
              value={selected?.id ?? ""}
              onChange={(event) =>
                setSearchParams(
                  event.target.value ? { scheduledVisitId: event.target.value } : {},
                  { replace: true },
                )
              }
              className={inputClass(false)}
            >
              <option value="">Selecione a visita</option>
              {realizedVisits.map((visit) => (
                <option key={visit.id} value={visit.id}>
                  {visit.participantName} · {visit.plannedVisitName} ·{" "}
                  {formatDateTime(visit.scheduledAt)}
                </option>
              ))}
            </select>
          </div>

          {!selected && (
            <p className="mt-6 text-sm text-slate-500">
              Escolha uma visita para consultar os resultados registrados.
            </p>
          )}

          {selected && resultsState.error && (
            <div className="mt-6">
              <FeedbackMessage tone="error">
                <span>{resultsState.error}</span>{" "}
                <button
                  type="button"
                  onClick={() => void loadResults(studyId, selected.id)}
                  className="ml-2 font-semibold underline"
                >
                  Tentar novamente
                </button>
              </FeedbackMessage>
            </div>
          )}
          {selected && resultsState.loading && (
            <p role="status" className="mt-6 text-sm text-teal-700">
              Carregando resultados...
            </p>
          )}

          {selected && !resultsState.loading && !resultsState.error && results.length > 0 && (
            <ul className="mt-6 space-y-4">
              {results.map((result) => (
                <li
                  key={result.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h2 className="break-words font-semibold text-slate-800">
                      {result.activityName}
                    </h2>
                    <span className="text-xs text-slate-500">
                      Registrado em {formatDateTime(result.recordedAt)}
                    </span>
                  </div>
                  <p className="mt-3 whitespace-pre-wrap break-words text-sm text-slate-700">
                    {result.resultValue}
                  </p>
                  {result.notes && (
                    <p className="mt-3 whitespace-pre-wrap break-words border-t border-slate-100 pt-3 text-sm text-slate-500">
                      <span className="font-semibold text-slate-600">Observações: </span>
                      {result.notes}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
          {selected && !resultsState.loading && !resultsState.error && results.length === 0 && (
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center shadow-sm">
              <p className="font-semibold text-slate-700">
                Nenhum resultado registrado para esta visita.
              </p>
              {canWrite && (
                <p className="mt-2 text-sm text-slate-500">
                  Use "+ Registrar resultado" para informar o primeiro.
                </p>
              )}
            </div>
          )}
        </>
      )}

      {isDemo && (
        <p className="mt-6 text-xs leading-relaxed text-slate-500">
          Sessão demonstrativa: os resultados ficam somente em memória e voltam ao original ao
          atualizar a página.
        </p>
      )}
    </main>
  );
}