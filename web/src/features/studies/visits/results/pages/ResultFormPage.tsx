import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { FeedbackMessage } from "../../../../../shared/components/FeedbackMessage";
import { useAuth } from "../../../../auth/context/AuthContext";
import { useApiErrorHandler } from "../../../../auth/hooks/useApiErrorHandler";
import { useStudies } from "../../../context/StudiesContext";
import type { Study } from "../../../types";
import { useVisits } from "../../context/VisitsContext";
import { useScheduling } from "../../scheduling/context/SchedulingContext";
import type { VisitActivity } from "../../types";
import { ResultForm } from "../components/ResultForm";
import { useResults } from "../context/ResultsContext";
import { useRealizedVisits } from "../hooks/useRealizedVisits";
import type { ScheduledVisitOption } from "../types";
import { emptyResultForm, toResultPayload } from "../validation/ResultValidation";
import type { ResultFormValues } from "../validation/ResultValidation";

export function ResultFormPage() {
  const { studyId = "" } = useParams();
  const [searchParams] = useSearchParams();
  const { getVisits, getState: getVisitsState, loadVisits } = useVisits();
  const { getState: getSchedulingState, loadScheduledVisits } = useScheduling();
  const { isDemo } = useAuth();
  const { getResults, getState: getResultsState, loadResults, createResult } = useResults();
  const { studies, findStudyById } = useStudies();
  const {
    options: realizedVisits,
    loading: loadingParticipants,
    error: participantsError,
    reload,
  } = useRealizedVisits(studyId);
  const handleApiError = useApiErrorHandler();

  const [submitting, setSubmitting] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  // Remonta o formulário depois de salvar, para registrar outro resultado em seguida.
  const [formKey, setFormKey] = useState(0);
  // Visita escolhida no formulário; null enquanto vale a pré-seleção da URL.
  const [chosenId, setChosenId] = useState<string | null>(null);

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

  // As atividades vêm das visitas previstas do estudo (RF06).
  useEffect(() => {
    const controller = new AbortController();
    void loadVisits(studyId, controller.signal);
    return () => controller.abort();
  }, [studyId, loadVisits]);

  // As visitas realizadas vêm dos agendamentos do estudo (RF12/RF13).
  useEffect(() => {
    const controller = new AbortController();
    void loadScheduledVisits(studyId, controller.signal);
    return () => controller.abort();
  }, [studyId, loadScheduledVisits]);

  const studyTitle = knownStudy?.title ?? fetchedStudy?.title ?? "Estudo";
  const visitsState = getVisitsState(studyId);
  const schedulingState = getSchedulingState(studyId);
  const loading = loadingParticipants || visitsState.loading || schedulingState.loading;
  const loadError = participantsError ?? visitsState.error ?? schedulingState.error;

  function getActivities(scheduledVisit: ScheduledVisitOption): VisitActivity[] {
    return (
      getVisits(studyId).find((visit) => visit.id === scheduledVisit.plannedVisitId)
        ?.activities ?? []
    );
  }

  // Permite abrir o formulário já com a visita escolhida (?scheduledVisitId=...).
  const presetId = searchParams.get("scheduledVisitId") ?? "";
  const presetVisit = realizedVisits.find((visit) => visit.id === presetId);
  const selectedVisitId = chosenId ?? presetVisit?.id ?? "";
  const resultsState = selectedVisitId
    ? getResultsState(selectedVisitId)
    : { loading: false, error: null };

  // Os resultados já registrados da visita escolhida impedem repetir uma atividade.
  useEffect(() => {
    if (!selectedVisitId) return;
    const controller = new AbortController();
    void loadResults(studyId, selectedVisitId, controller.signal);
    return () => controller.abort();
  }, [studyId, selectedVisitId, loadResults]);

  async function handleSubmit(values: ResultFormValues) {
    const visit = realizedVisits.find((item) => item.id === values.scheduledVisitId);
    const activity = visit
      ? getActivities(visit).find((item) => item.id === values.visitActivityId)
      : undefined;
    if (!visit || !activity) {
      setRequestError("A visita ou a atividade selecionada não está mais disponível.");
      return;
    }
    setSubmitting(true);
    setRequestError(null);
    try {
      await createResult(visit, activity.name, toResultPayload(values));
      setNotice(
        isDemo
          ? `Resultado da atividade "${activity.name}" registrado nesta demonstração (somente em memória).`
          : `Resultado da atividade "${activity.name}" registrado com sucesso.`,
      );
      setFormKey((key) => key + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setRequestError(handleApiError(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-8 lg:py-10">
      <Link
        to={`/studies/${studyId}/scheduling`}
        className="text-sm font-medium text-teal-700 hover:underline"
      >
        ← Voltar para agendamentos
      </Link>
      <p className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-teal-700">
        Pesquisa / Estudos
      </p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
        Registrar resultado de avaliação
      </h1>
      <p className="mt-2 break-words text-sm text-slate-500 sm:text-base">{studyTitle}</p>
      <Link
        to={`/studies/${studyId}/results${selectedVisitId ? `?scheduledVisitId=${selectedVisitId}` : ""}`}
        className="mt-3 inline-block text-sm font-medium text-teal-700 hover:underline"
      >
        Ver resultados registrados
      </Link>

      {notice && (
        <div className="mt-6">
          <FeedbackMessage tone="success" onDismiss={() => setNotice(null)}>
            {notice}
          </FeedbackMessage>
        </div>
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
          Carregando visitas realizadas e atividades previstas...
        </p>
      )}

      {!loading && !loadError && realizedVisits.length === 0 && (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
          <p className="font-semibold text-slate-700">
            Nenhuma visita realizada neste estudo.
          </p>
          <p className="mt-2 text-sm text-slate-500">
            Os resultados só podem ser registrados depois que o coordenador registra a visita
            agendada como realizada.
          </p>
          <Link
            to={`/studies/${studyId}/scheduling`}
            className="mt-5 inline-block rounded-xl border border-teal-700 px-5 py-3 text-sm font-semibold text-teal-700 hover:bg-teal-50"
          >
            Ver agendamentos
          </Link>
        </div>
      )}

      {!loading && !loadError && realizedVisits.length > 0 && (
        <div className="mt-6">
          <ResultForm
            key={formKey}
            initialValues={emptyResultForm(selectedVisitId)}
            scheduledVisits={realizedVisits}
            getActivities={getActivities}
            getResults={getResults}
            resultsState={resultsState}
            onScheduledVisitChange={setChosenId}
            cancelTo={`/studies/${studyId}/scheduling`}
            submitting={submitting}
            requestError={requestError}
            onSubmit={handleSubmit}
          />
        </div>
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