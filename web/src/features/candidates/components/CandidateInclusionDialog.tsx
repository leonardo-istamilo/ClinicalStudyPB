import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { FeedbackMessage } from "../../../shared/components/FeedbackMessage";
import { useStudyCriteria } from "../eligibility/hooks/useStudyCriteria";
import { criteriaSignature } from "../eligibility/eligibilityValidation";
import type {
  LocalEligibilityEvaluation,
  StudyCriterion,
} from "../eligibility/types";
import type { SimulatedConsent } from "../consent/types";
import type { LocalInclusionPreview } from "../inclusion/types";
import { assessInclusionPreview } from "../inclusion/inclusionValidation";
import type { Candidate } from "../types";

type Props = {
  candidate: Candidate;
  consent?: SimulatedConsent;
  evaluation?: LocalEligibilityEvaluation;
  existingPreview?: LocalInclusionPreview;
  canPrepare: boolean;
  onPrepare: (candidateId: string, criteria: StudyCriterion[]) => void;
  onClose: () => void;
};

export function CandidateInclusionDialog({
  candidate,
  consent,
  evaluation,
  existingPreview,
  canPrepare,
  onPrepare,
  onClose,
}: Props) {
  const { criteria, loading, error, reload } = useStudyCriteria(
    candidate.studyId,
  );
  const assessment = assessInclusionPreview(
    candidate,
    consent,
    evaluation,
    criteria,
  );
  const currentSignature = criteriaSignature(criteria);
  const previousIsCurrent = Boolean(
    existingPreview &&
    !loading &&
    !error &&
    existingPreview.studyId === candidate.studyId &&
    existingPreview.criteriaSignature === currentSignature,
  );
  const [confirmed, setConfirmed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const firstFocus = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    firstFocus.current?.focus();
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      !canPrepare ||
      !confirmed ||
      loading ||
      error ||
      !assessment.ready ||
      previousIsCurrent ||
      saving
    )
      return;
    setSaving(true);
    setSaveError(null);
    try {
      onPrepare(candidate.id, criteria);
    } catch (reason) {
      setSaveError(
        reason instanceof Error
          ? reason.message
          : "Não foi possível preparar a prévia local.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="inclusion-preview-title"
        aria-describedby="inclusion-preview-description"
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-teal-700">
              Recrutamento / RF11 · Task #3638
            </p>
            <h2
              id="inclusion-preview-title"
              className="mt-2 text-xl font-bold text-slate-900"
            >
              Solicitação de inclusão — prévia
            </h2>
          </div>
          <button
            type="button"
            ref={firstFocus}
            onClick={onClose}
            aria-label="Fechar prévia de inclusão"
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Fechar
          </button>
        </div>
        <p
          id="inclusion-preview-description"
          className="mt-3 text-sm text-slate-600"
        >
          Prévia de interface feita somente com dados fictícios. Nenhuma
          inclusão será enviada à API, nenhuma vaga será reservada e nenhum
          participante será criado.
        </p>
        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
          <p>
            <strong>Candidato:</strong> {candidate.name}
          </p>
          <p className="mt-1">
            <strong>Estudo:</strong> {candidate.studyTitle}
          </p>
        </div>
        <div className="mt-5 space-y-3">
          <h3 className="font-semibold text-slate-800">
            Pré-checagem local (não oficial)
          </h3>
          {loading && (
            <p role="status" className="text-sm text-slate-600">
              Carregando os critérios RF05 do estudo...
            </p>
          )}
          {error && (
            <div className="space-y-2">
              <FeedbackMessage tone="error">{error}</FeedbackMessage>
              <button
                type="button"
                onClick={reload}
                className="rounded-lg border border-teal-700 px-3 py-2 text-sm font-semibold text-teal-800"
              >
                Tentar novamente
              </button>
            </div>
          )}
          {!loading &&
            !error &&
            (assessment.ready ? (
              <FeedbackMessage tone="success">
                Consentimento e respostas da avaliação local são compatíveis com
                esta prévia. Isso NÃO equivale a elegibilidade confirmada.
              </FeedbackMessage>
            ) : (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
                <p className="font-semibold">
                  Pendências para preparar a prévia:
                </p>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {assessment.issues.map((issue) => (
                    <li key={issue}>{issue}</li>
                  ))}
                </ul>
              </div>
            ))}
          <p className="text-xs text-slate-600">
            A disponibilidade de vagas, o estado do estudo, a duplicidade de
            participante e a elegibilidade definitiva precisam ser validados
            pelo backend na Task #3639.
          </p>
          <Link
            to={`/candidates/${candidate.id}/eligibility`}
            onClick={onClose}
            className="inline-block text-sm font-semibold text-teal-700 hover:underline"
          >
            Abrir avaliação dos critérios
          </Link>
        </div>
        {previousIsCurrent ? (
          <div className="mt-5 space-y-3">
            <FeedbackMessage tone="success">
              Prévia local de solicitação já registrada. Nenhum participante foi
              incluído.
            </FeedbackMessage>
            <p className="text-sm text-slate-700">
              Registrada em:{" "}
              {new Date(existingPreview!.recordedAt).toLocaleString("pt-BR")}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold"
            >
              Voltar à listagem
            </button>
          </div>
        ) : canPrepare ? (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {existingPreview && !loading && !error && (
              <p role="note" className="text-sm text-amber-900">
                A prévia anterior se refere a uma versão diferente dos
                critérios. Faça nova avaliação antes de preparar outra prévia.
              </p>
            )}
            {saveError && (
              <FeedbackMessage tone="error">{saveError}</FeedbackMessage>
            )}
            <label className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(event) => setConfirmed(event.target.checked)}
                className="mt-1 accent-teal-700"
              />
              <span>
                Confirmo que desejo{" "}
                <strong>simular a preparação de uma solicitação</strong>. Isso
                não efetua inclusão nem altera registros no banco.
              </span>
            </label>
            <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={
                  !confirmed ||
                  loading ||
                  Boolean(error) ||
                  !assessment.ready ||
                  saving
                }
                className="rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Preparar solicitação (simulação)
              </button>
            </div>
          </form>
        ) : (
          <p className="mt-5 text-sm text-slate-700">
            Seu perfil não pode preparar esta solicitação demonstrativa.
          </p>
        )}
      </section>
    </div>
  );
}
