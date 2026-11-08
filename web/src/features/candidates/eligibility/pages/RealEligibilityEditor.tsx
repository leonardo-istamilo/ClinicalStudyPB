import { useEffect, useState, type FormEvent } from "react";
import { getErrorMessage } from "../../../../shared/api/apiErrors";
import { FeedbackMessage } from "../../../../shared/components/FeedbackMessage";
import type { StudyCriterion } from "../types";
import {
  eligibilityAnswerLabels,
  eligibilityResultLabels,
  toEvaluationPayload,
  validateRealEvaluation,
} from "../evaluationPayload";
import {
  createEligibilityEvaluation,
  getEligibilityEvaluation,
  listEligibilityEvaluations,
  type EvaluationResponse,
} from "../services/EligibilityApi";

const resultColor = {
  ELEGIVEL: "bg-teal-50 text-teal-800",
  INELEGIVEL: "bg-red-50 text-red-800",
  PENDENTE: "bg-amber-50 text-amber-800",
} as const;

function dateLabel(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString("pt-BR");
}

function ResultTag({ evaluation }: { evaluation: EvaluationResponse }) {
  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${resultColor[evaluation.result]}`}
    >
      {eligibilityResultLabels[evaluation.result]}
    </span>
  );
}

type Props = {
  studyId: string;
  candidateId: string;
  token: string;
  criteria: StudyCriterion[];
  canWrite: boolean;
};

type HistoryState = {
  key: number;
  evaluations: EvaluationResponse[];
  error: string | null;
};

export function RealEligibilityEditor({
  studyId,
  candidateId,
  token,
  criteria,
  canWrite,
}: Props) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [savedResponse, setSavedResponse] = useState<EvaluationResponse | null>(
    null,
  );
  const [reloadKey, setReloadKey] = useState(0);
  const [historyState, setHistoryState] = useState<HistoryState | null>(null);
  const [detailState, setDetailState] = useState<{
    id: string;
    evaluation?: EvaluationResponse;
    error?: string;
  } | null>(null);
  const [loadingDetailId, setLoadingDetailId] = useState<string | null>(null);

  // Consultar avaliações na API. O resultado da consulta sempre pertence a esta
  // combinação de candidato/estudo, pois o componente recebe uma key por candidato.
  useEffect(() => {
    const controller = new AbortController();
    void listEligibilityEvaluations(
      token,
      studyId,
      candidateId,
      controller.signal,
    )
      .then((evaluations) => {
        if (!controller.signal.aborted)
          setHistoryState({ key: reloadKey, evaluations, error: null });
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted)
          setHistoryState({
            key: reloadKey,
            evaluations: [],
            error: getErrorMessage(cause),
          });
      });
    return () => controller.abort();
  }, [token, studyId, candidateId, reloadKey]);

  const historyReady = historyState?.key === reloadKey;
  const history = historyReady ? (historyState?.evaluations ?? []) : [];
  const historyError = historyReady ? historyState?.error : null;
  // Uma resposta 201 confirmada não pode desaparecer de uma listagem carregada antes do POST.
  const visibleHistory =
    savedResponse && !history.some((entry) => entry.id === savedResponse.id)
      ? [savedResponse, ...history]
      : history;
  const latest = savedResponse ?? history[0] ?? null;
  const answered = criteria.filter((criterion) =>
    ["ATENDE", "NAO_ATENDE", "PENDENTE"].includes(answers[criterion.id]),
  ).length;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canWrite || submitting) return;
    setSubmitError("");
    setSavedResponse(null);
    const validation = validateRealEvaluation(criteria, answers);
    setErrors(validation);
    if (Object.keys(validation).length) return;
    setSubmitting(true);
    try {
      const response = await createEligibilityEvaluation(
        token,
        studyId,
        candidateId,
        toEvaluationPayload(criteria, answers),
      );
      setSavedResponse(response);
      setHistoryState((current) => ({
        key: reloadKey,
        evaluations: [
          response,
          ...(current?.key === reloadKey ? current.evaluations : []).filter(
            (entry) => entry.id !== response.id,
          ),
        ],
        error: null,
      }));
      setAnswers({});
      setErrors({});
      setDetailState(null);
    } catch (cause: unknown) {
      setSubmitError(
        `${getErrorMessage(cause)} Se a conexão caiu durante o envio, consulte o histórico antes de tentar novamente.`,
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function openDetails(id: string) {
    if (loadingDetailId) return;
    if (detailState?.id === id && detailState.evaluation) {
      setDetailState(null);
      return;
    }
    setLoadingDetailId(id);
    setDetailState({ id });
    try {
      const evaluation = await getEligibilityEvaluation(
        token,
        studyId,
        candidateId,
        id,
      );
      setDetailState({ id, evaluation });
    } catch (cause: unknown) {
      setDetailState({ id, error: getErrorMessage(cause) });
    } finally {
      setLoadingDetailId(null);
    }
  }

  function section(title: string, items: StudyCriterion[], exclusion: boolean) {
    if (!items.length) return null;
    return (
      <section aria-label={title} className="space-y-4">
        <h3 className="text-lg font-bold text-slate-900">{title}</h3>
        <p className="text-xs text-slate-600">
          {exclusion
            ? "ATENDE significa que o fator de EXCLUSÃO está presente."
            : "ATENDE significa que o candidato satisfaz o critério de INCLUSÃO."}
        </p>
        {items.map((criterion) => (
          <fieldset
            key={criterion.id}
            className="rounded-xl border border-slate-200 p-4 sm:p-5"
          >
            <legend className="px-1 text-sm font-semibold text-slate-900">
              {criterion.order}. {criterion.description}
            </legend>
            <div className="mt-3 flex flex-wrap gap-5">
              {(["ATENDE", "NAO_ATENDE", "PENDENTE"] as const).map((answer) => (
                <label
                  key={answer}
                  className="flex items-center gap-2 text-sm text-slate-700"
                >
                  <input
                    className="size-4 accent-teal-700"
                    type="radio"
                    name={`criterion-${criterion.id}`}
                    value={answer}
                    checked={answers[criterion.id] === answer}
                    onChange={() => {
                      setAnswers((current) => ({
                        ...current,
                        [criterion.id]: answer,
                      }));
                      setErrors((current) => {
                        const next = { ...current };
                        delete next[criterion.id];
                        return next;
                      });
                      setSavedResponse(null);
                      setSubmitError("");
                    }}
                    disabled={!canWrite || submitting}
                  />
                  {answer === "ATENDE"
                    ? exclusion
                      ? "Presente"
                      : "Atende"
                    : answer === "NAO_ATENDE"
                      ? exclusion
                        ? "Ausente"
                        : "Não atende"
                      : "Pendente"}
                </label>
              ))}
            </div>
            {errors[criterion.id] && (
              <p role="alert" className="mt-2 text-sm text-red-700">
                {errors[criterion.id]}
              </p>
            )}
          </fieldset>
        ))}
      </section>
    );
  }

  const inclusions = [...criteria]
    .filter((c) => c.type === "INCLUSAO")
    .sort((a, b) => a.order - b.order);
  const exclusions = [...criteria]
    .filter((c) => c.type === "EXCLUSAO")
    .sort((a, b) => a.order - b.order);

  return (
    <div className="mt-6 space-y-7">
      {canWrite && criteria.length > 0 && (
        <form
          onSubmit={(event) => void submit(event)}
          noValidate
          className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
        >
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Nova avaliação de elegibilidade
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Responda cada critério ou marque Pendente. A API registrará uma
              nova avaliação e calculará o resultado oficial.
            </p>
            <p className="mt-2 text-xs text-slate-500">
              Respostas: {answered} de {criteria.length}
            </p>
          </div>
          {section("Critérios de inclusão", inclusions, false)}
          {section("Critérios de exclusão", exclusions, true)}
          {errors.form && (
            <p role="alert" className="text-sm text-red-700">
              {errors.form}
            </p>
          )}
          {submitError && (
            <FeedbackMessage tone="error">{submitError}</FeedbackMessage>
          )}
          {savedResponse && (
            <div
              role="status"
              className="rounded-xl bg-teal-50 p-4 text-sm text-teal-900"
            >
              Avaliação salva na API. Resultado oficial:{" "}
              <strong>{eligibilityResultLabels[savedResponse.result]}</strong>.
            </div>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
          >
            {submitting ? "Registrando..." : "Registrar avaliação na API"}
          </button>
        </form>
      )}
      {!canWrite && criteria.length > 0 && (
        <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
          PESQUISADOR pode consultar o histórico e os resultados, mas somente
          COORDENADOR pode registrar avaliações.
        </p>
      )}
      <section
        aria-label="Histórico de avaliações"
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-900">
            Histórico de avaliações (API)
          </h2>
          <button
            type="button"
            onClick={() => {
              setSavedResponse(null);
              setDetailState(null);
              setReloadKey((n) => n + 1);
            }}
            className="rounded-lg border border-teal-700 px-3 py-2 text-sm font-semibold text-teal-800"
          >
            Atualizar histórico
          </button>
        </div>
        {!historyReady && (
          <p role="status" className="text-sm text-slate-600">
            Carregando avaliações registradas...
          </p>
        )}
        {historyError && (
          <FeedbackMessage tone="error">
            Não foi possível carregar o histórico. {historyError}
          </FeedbackMessage>
        )}
        {latest && (
          <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-800">
            <span className="mr-2 font-semibold">
              Último resultado confirmado:
            </span>
            <ResultTag evaluation={latest} />
            <span className="ml-2 text-xs text-slate-600">
              {dateLabel(latest.evaluatedAt)}
            </span>
          </div>
        )}
        {historyReady && !historyError && visibleHistory.length === 0 && (
          <p className="text-sm text-slate-600">
            Nenhuma avaliação registrada para este candidato.
          </p>
        )}
        {visibleHistory.map((evaluation) => (
          <article
            key={evaluation.id}
            className="rounded-xl border border-slate-200 p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <ResultTag evaluation={evaluation} />
                <span className="text-sm text-slate-600">
                  {dateLabel(evaluation.evaluatedAt)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => void openDetails(evaluation.id)}
                className="font-semibold text-teal-700 hover:underline"
                disabled={loadingDetailId !== null}
              >
                {loadingDetailId === evaluation.id
                  ? "Carregando..."
                  : detailState?.id === evaluation.id && detailState.evaluation
                    ? "Ocultar respostas"
                    : "Ver respostas"}
              </button>
            </div>
            {detailState?.id === evaluation.id && detailState.error && (
              <p role="alert" className="mt-3 text-sm text-red-700">
                {detailState.error}
              </p>
            )}
            {detailState?.id === evaluation.id && detailState.evaluation && (
              <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
                {detailState.evaluation.answers.map((answer) => (
                  <p
                    key={answer.criterionId}
                    className="text-sm text-slate-700"
                  >
                    <span className="font-semibold">
                      {answer.criterionDescription}
                    </span>
                    : {eligibilityAnswerLabels[answer.answer]}
                  </p>
                ))}
              </div>
            )}
          </article>
        ))}
      </section>
    </div>
  );
}
