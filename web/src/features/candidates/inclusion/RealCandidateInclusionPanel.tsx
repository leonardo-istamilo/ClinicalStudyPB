import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ApiHttpError, getErrorMessage } from "../../../shared/api/apiErrors";
import { FeedbackMessage } from "../../../shared/components/FeedbackMessage";
import type { Candidate } from "../types";
import { findCandidateConsent } from "../consent/services/CandidateConsentApi";
import { listEligibilityEvaluations } from "../eligibility/services/EligibilityApi";
import { useIncludedParticipants } from "./hooks/useIncludedParticipants";
import {
  includeCandidate,
  type IncludedParticipantResponse,
} from "./services/IncludedParticipantsApi";

type Props = {
  candidate: Candidate;
  token: string;
  canInclude: boolean;
  onIncluded?: (participant: IncludedParticipantResponse) => void;
  onClose?: () => void;
};

type Readiness =
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "ready"; latest: string | null; decision: string | null };

function dateLabel(value: string): string {
  return new Date(value).toLocaleString("pt-BR");
}

export function RealCandidateInclusionPanel({
  candidate,
  token,
  canInclude,
  onIncluded,
  onClose,
}: Props) {
  const inclusion = useIncludedParticipants([candidate], token, true);
  const status = inclusion.lookup(candidate.studyId, candidate.id);
  const [readinessState, setReadinessState] = useState<{
    key: string;
    value: Readiness;
  } | null>(null);
  const [retry, setRetry] = useState(0);
  const identity = `${token}|${candidate.studyId}|${candidate.id}|${retry}`;
  const readiness: Readiness =
    readinessState?.key === identity
      ? readinessState.value
      : { kind: "loading" };
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState<IncludedParticipantResponse | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!onClose) return;
    closeRef.current?.focus();
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !submitting) onClose();
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [onClose, submitting]);

  useEffect(() => {
    const controller = new AbortController();
    void (async () => {
      const [evaluations, consent] = await Promise.allSettled([
        listEligibilityEvaluations(
          token,
          candidate.studyId,
          candidate.id,
          controller.signal,
        ),
        findCandidateConsent(
          token,
          candidate.studyId,
          candidate.id,
          controller.signal,
        ),
      ]);
      if (controller.signal.aborted) return;
      if (evaluations.status === "rejected" || consent.status === "rejected") {
        const reason =
          evaluations.status === "rejected"
            ? evaluations.reason
            : consent.status === "rejected"
              ? consent.reason
              : null;
        setReadinessState({
          key: identity,
          value: { kind: "error", message: getErrorMessage(reason) },
        });
        return;
      }
      setReadinessState({
        key: identity,
        value: {
          kind: "ready",
          latest: evaluations.value[0]?.result ?? null,
          decision: consent.value?.decision ?? null,
        },
      });
    })();
    return () => controller.abort();
  }, [candidate.id, candidate.studyId, token, identity]);

  const included =
    saved ?? (status.status === "included" ? status.participant : null);
  const prerequisitesReady =
    readiness.kind === "ready" &&
    readiness.latest === "ELEGIVEL" &&
    readiness.decision === "ACEITO";
  const canSubmit =
    canInclude &&
    !included &&
    status.status === "not_included" &&
    prerequisitesReady &&
    confirmed &&
    !submitting;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setSaveError(null);
    try {
      const record = await includeCandidate(
        token,
        candidate.studyId,
        candidate.id,
      );
      // O 201 confirma a gravação. Não confundir falha posterior do GET com falha do POST.
      setSaved(record);
      inclusion.refresh();
      onIncluded?.(record);
    } catch (cause: unknown) {
      setSaveError(
        `${getErrorMessage(cause)} ${
          cause instanceof ApiHttpError && cause.status === 409
            ? "Consulte a listagem antes de tentar novamente: pode ser duplicidade ou limite de vagas."
            : "O backend valida a última avaliação, o consentimento e as vagas."
        }`,
      );
      // O 409 pode ser duplicidade criada por outra sessão; reconsultar inclusão.
      if (cause instanceof ApiHttpError && cause.status === 409)
        inclusion.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  const content = (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-teal-700">
            Recrutamento / RF11 · Task #3639
          </p>
          <h2
            id="real-inclusion-title"
            className="mt-2 text-xl font-bold text-slate-900"
          >
            Inclusão de participante (API)
          </h2>
        </div>
        {onClose && (
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 disabled:opacity-60"
          >
            Fechar
          </button>
        )}
      </div>
      <p className="mt-3 text-sm text-slate-600">
        Esta ação efetiva uma inclusão no PostgreSQL e ocupa uma vaga do estudo.
        A decisão final pertence ao backend; não é uma prévia.
      </p>
      <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
        <p>
          <strong>Candidato:</strong> {candidate.name} ({candidate.code})
        </p>
        <p className="mt-1">
          <strong>Estudo:</strong> {candidate.studyTitle}
        </p>
      </div>
      {included ? (
        <div className="mt-5 space-y-2">
          <FeedbackMessage tone="success">
            Participante incluído no estudo e registrado na API RF11.
          </FeedbackMessage>
          <p className="text-sm text-slate-700">
            <strong>Incluído em:</strong> {dateLabel(included.includedAt)}
          </p>
          <p className="break-all text-xs text-slate-500">
            Registro: {included.id}
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          <h3 className="font-semibold text-slate-800">
            Verificações antes da inclusão
          </h3>
          {(status.status === "loading" || readiness.kind === "loading") && (
            <p role="status" className="text-sm text-slate-600">
              Consultando inclusões, elegibilidade e consentimento na API...
            </p>
          )}
          {status.status === "error" && (
            <FeedbackMessage tone="error">
              Falha ao consultar participantes incluídos: {status.message}. Não
              é seguro concluir que o candidato ainda não foi incluído.
            </FeedbackMessage>
          )}
          {readiness.kind === "error" && (
            <FeedbackMessage tone="error">
              Falha ao consultar elegibilidade ou consentimento:{" "}
              {readiness.message}
            </FeedbackMessage>
          )}
          {readiness.kind === "ready" && (
            <div className="space-y-2 rounded-xl border border-slate-200 p-4 text-sm">
              <p>
                <strong>Última avaliação:</strong>{" "}
                {readiness.latest ?? "Não registrada"}
              </p>
              <p>
                <strong>Consentimento:</strong>{" "}
                {readiness.decision === "ACEITO"
                  ? "Aceito"
                  : readiness.decision === "RECUSADO"
                    ? "Recusado"
                    : "Não registrado"}
              </p>
              {!prerequisitesReady && (
                <p className="text-amber-900">
                  É necessário ter uma avaliação ELEGIVEL mais recente e
                  consentimento ACEITO. Registre os dados antes de solicitar a
                  inclusão.
                </p>
              )}
            </div>
          )}
          <div className="flex flex-wrap gap-4 text-sm font-semibold text-teal-700">
            <Link
              to={`/candidates/${candidate.id}/eligibility`}
              onClick={onClose}
            >
              Consultar avaliações
            </Link>
            {onClose && (
              <Link
                to={`/studies/${candidate.studyId}/candidates/${candidate.id}`}
                onClick={onClose}
              >
                Consultar consentimento
              </Link>
            )}
          </div>
          {canInclude && (
            <form
              onSubmit={(event) => void submit(event)}
              className="space-y-4"
            >
              {saveError && (
                <FeedbackMessage tone="error">{saveError}</FeedbackMessage>
              )}
              <label className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(event) => setConfirmed(event.target.checked)}
                  disabled={
                    submitting ||
                    status.status !== "not_included" ||
                    !prerequisitesReady
                  }
                  className="mt-1 size-4 accent-teal-700"
                />
                <span>
                  Confirmo a <strong>inclusão real</strong> deste candidato. A
                  operação ocupa uma vaga e será validada novamente pelo
                  backend.
                </span>
              </label>
              <button
                type="submit"
                disabled={!canSubmit}
                className="rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? "Incluindo..." : "Confirmar inclusão na API"}
              </button>
            </form>
          )}
          {!canInclude && (
            <p className="text-sm text-slate-700">
              Seu perfil pode consultar inclusões, mas somente COORDENADOR pode
              incluir candidatos.
            </p>
          )}
          {(status.status === "error" || readiness.kind === "error") && (
            <button
              type="button"
              onClick={() => {
                inclusion.refresh();
                setRetry((value) => value + 1);
              }}
              className="rounded-lg border border-teal-700 px-3 py-2 text-sm font-semibold text-teal-800"
            >
              Tentar novamente
            </button>
          )}
        </div>
      )}
    </>
  );

  if (!onClose) {
    return (
      <section
        aria-label="Inclusão real do candidato"
        className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        {content}
      </section>
    );
  }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="real-inclusion-title"
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
      >
        {content}
      </section>
    </div>
  );
}
