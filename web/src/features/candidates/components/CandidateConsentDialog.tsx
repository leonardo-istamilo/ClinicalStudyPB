import { useEffect, useRef, useState, type FormEvent } from "react";
import { FeedbackMessage } from "../../../shared/components/FeedbackMessage";
import {
  CONSENT_OBSERVATIONS_MAX,
  validateConsentDraft,
  type ConsentDraft,
  type ConsentErrors,
} from "../consent/consentValidation";
import type { SimulatedConsent } from "../consent/types";
import type { Candidate } from "../types";

type Props = {
  candidate: Candidate;
  existingConsent?: SimulatedConsent;
  canRegister: boolean;
  onSave: (candidateId: string, draft: ConsentDraft) => void;
  onClose: () => void;
};

export function CandidateConsentDialog({
  candidate,
  existingConsent,
  canRegister,
  onSave,
  onClose,
}: Props) {
  const [draft, setDraft] = useState<ConsentDraft>({
    confirmed: false,
    observations: "",
  });
  const [errors, setErrors] = useState<ConsentErrors>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const initialFocus = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    initialFocus.current?.focus();
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canRegister || existingConsent || submitting) return;
    setSaveError(null);
    const nextErrors = validateConsentDraft(draft);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setSubmitting(true);
    try {
      onSave(candidate.id, draft);
    } catch (error) {
      setSaveError(
        error instanceof Error
          ? error.message
          : "Não foi possível registrar a simulação.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="candidate-consent-title"
        aria-describedby="candidate-consent-description"
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-teal-700">
              Recrutamento / RF10
            </p>
            <h2
              id="candidate-consent-title"
              className="mt-2 text-xl font-bold text-slate-900"
            >
              Consentimento simulado
            </h2>
          </div>
          <button
            ref={initialFocus}
            type="button"
            onClick={onClose}
            aria-label="Fechar consentimento"
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Fechar
          </button>
        </div>
        <p
          id="candidate-consent-description"
          className="mt-3 text-sm text-slate-600"
        >
          Registro fictício para testes acadêmicos. Não representa consentimento
          real ou assinatura do candidato.
        </p>
        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
          <p>
            <strong>Candidato:</strong> {candidate.name}
          </p>
          <p className="mt-1">
            <strong>Estudo:</strong> {candidate.studyTitle}
          </p>
        </div>
        {existingConsent ? (
          <div className="mt-5 space-y-4">
            <FeedbackMessage tone="success">
              Consentimento SIMULADO registrado nesta sessão.
            </FeedbackMessage>
            <dl className="space-y-2 text-sm text-slate-700">
              <div>
                <dt className="font-semibold">Data/hora do registro</dt>
                <dd>
                  {new Date(existingConsent.recordedAt).toLocaleString("pt-BR")}
                </dd>
              </div>
              <div>
                <dt className="font-semibold">Observações</dt>
                <dd className="whitespace-pre-wrap">
                  {existingConsent.observations || "Nenhuma observação."}
                </dd>
              </div>
            </dl>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800"
              >
                Voltar à listagem
              </button>
            </div>
          </div>
        ) : !canRegister ? (
          <div className="mt-5">
            <FeedbackMessage tone="error">
              Seu perfil não tem permissão para registrar consentimento simulado
              nesta interface.
            </FeedbackMessage>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="mt-5 space-y-5">
            {saveError && (
              <FeedbackMessage tone="error">{saveError}</FeedbackMessage>
            )}
            <div>
              <label
                htmlFor="consent-observations"
                className="text-sm font-semibold text-slate-700"
              >
                Observações (opcional)
              </label>
              <textarea
                id="consent-observations"
                rows={3}
                value={draft.observations}
                onChange={(event) => {
                  setDraft((current) => ({
                    ...current,
                    observations: event.target.value,
                  }));
                  setErrors((current) => ({
                    ...current,
                    observations: undefined,
                  }));
                }}
                aria-invalid={Boolean(errors.observations)}
                aria-describedby={
                  errors.observations ? "consent-observations-error" : undefined
                }
                className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-teal-700"
                placeholder="Informe apenas dados fictícios."
              />
              <p className="mt-1 text-xs text-slate-500">
                Máximo de {CONSENT_OBSERVATIONS_MAX} caracteres.
              </p>
              {errors.observations && (
                <p
                  id="consent-observations-error"
                  role="alert"
                  className="mt-1 text-sm text-red-700"
                >
                  {errors.observations}
                </p>
              )}
            </div>
            <div>
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
                <input
                  type="checkbox"
                  checked={draft.confirmed}
                  onChange={(event) => {
                    setDraft((current) => ({
                      ...current,
                      confirmed: event.target.checked,
                    }));
                    setErrors((current) => ({
                      ...current,
                      confirmed: undefined,
                    }));
                  }}
                  aria-invalid={Boolean(errors.confirmed)}
                  aria-describedby={
                    errors.confirmed ? "consent-confirmed-error" : undefined
                  }
                  className="mt-1 accent-teal-700"
                />
                <span>
                  Confirmo que este é um{" "}
                  <strong>registro de consentimento apenas simulado</strong>,
                  destinado a testes com dados fictícios.
                </span>
              </label>
              {errors.confirmed && (
                <p
                  id="consent-confirmed-error"
                  role="alert"
                  className="mt-1 text-sm text-red-700"
                >
                  {errors.confirmed}
                </p>
              )}
            </div>
            <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
              >
                Registrar consentimento simulado
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
