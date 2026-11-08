import { useEffect, useRef, useState, type FormEvent } from "react";
import { ApiHttpError, getErrorMessage } from "../../../shared/api/apiErrors";
import { FeedbackMessage } from "../../../shared/components/FeedbackMessage";
import type { Candidate } from "../types";
import {
  findCandidateConsent,
  registerCandidateConsent,
  type CandidateConsentResponse,
} from "./services/CandidateConsentApi";

type Props = {
  candidate: Candidate;
  token: string;
  canRegister: boolean;
  onRegistered?: (consent: CandidateConsentResponse) => void;
  onClose?: () => void;
};

type LoadState =
  | { kind: "loading" }
  | { kind: "none" }
  | { kind: "registered"; consent: CandidateConsentResponse }
  | { kind: "error"; message: string };

export function RealCandidateConsentPanel({
  candidate,
  token,
  canRegister,
  onRegistered,
  onClose,
}: Props) {
  const [loaded, setLoaded] = useState<{
    identity: string;
    state: LoadState;
  } | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const closeButton = useRef<HTMLButtonElement>(null);
  const identity = `${candidate.studyId}/${candidate.id}/${token}`;
  const state: LoadState =
    loaded?.identity === identity ? loaded.state : { kind: "loading" };

  useEffect(() => {
    if (!onClose) return;
    closeButton.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !submitting) onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, submitting]);

  useEffect(() => {
    const controller = new AbortController();
    void (async () => {
      try {
        const found = await findCandidateConsent(
          token,
          candidate.studyId,
          candidate.id,
          controller.signal,
        );
        if (controller.signal.aborted) return;
        setLoaded({
          identity,
          state: found
            ? { kind: "registered", consent: found }
            : { kind: "none" },
        });
      } catch (error: unknown) {
        if (!controller.signal.aborted) {
          setLoaded({
            identity,
            state: { kind: "error", message: getErrorMessage(error) },
          });
        }
      }
    })();
    return () => controller.abort();
  }, [candidate.id, candidate.studyId, token, identity, retry]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state.kind !== "none" || !canRegister || !confirmed || submitting)
      return;
    setSubmitting(true);
    setSaveError(null);
    try {
      const saved = await registerCandidateConsent(
        token,
        candidate.studyId,
        candidate.id,
      );
      setLoaded({ identity, state: { kind: "registered", consent: saved } });
      setNotice("Aceite simulado registrado no backend com sucesso.");
      onRegistered?.(saved);
    } catch (error: unknown) {
      if (error instanceof ApiHttpError && error.status === 409) {
        // Um segundo registro pode ter sido criado em outra sessão.
        // Não declarar sucesso de POST; tentar recuperar o registro existente.
        try {
          const existing = await findCandidateConsent(
            token,
            candidate.studyId,
            candidate.id,
          );
          if (existing) {
            setLoaded({
              identity,
              state: { kind: "registered", consent: existing },
            });
            setNotice(
              "Este candidato já possui consentimento registrado no backend.",
            );
            onRegistered?.(existing);
          } else {
            setSaveError(
              "O servidor informou duplicidade, mas o registro não pôde ser recuperado.",
            );
          }
        } catch (lookupError: unknown) {
          setSaveError(getErrorMessage(lookupError));
        }
      } else {
        setSaveError(getErrorMessage(error));
      }
    } finally {
      setSubmitting(false);
    }
  }

  const contents = (
    <>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-teal-700">
            Recrutamento / RF10
          </p>
          <h2
            id="real-consent-title"
            className="mt-2 text-xl font-bold text-slate-900"
          >
            Consentimento simulado (API)
          </h2>
        </div>
        {onClose && (
          <button
            ref={closeButton}
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 disabled:opacity-50"
          >
            Fechar
          </button>
        )}
      </div>
      <p className="mt-3 text-sm text-slate-600">
        Registro acadêmico com dados fictícios; não é consentimento legal nem
        assinatura. O backend RF10 registra apenas o aceite e sua data — sem
        observações ou recusas.
      </p>
      <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
        <p>
          <strong>Candidato:</strong> {candidate.name}
        </p>
        <p className="mt-1">
          <strong>Estudo:</strong> {candidate.studyTitle}
        </p>
      </div>
      {notice && (
        <div className="mt-4">
          <FeedbackMessage tone="success">{notice}</FeedbackMessage>
        </div>
      )}
      {state.kind === "loading" && (
        <p role="status" className="mt-4 text-sm text-slate-600">
          Consultando consentimento na API...
        </p>
      )}
      {state.kind === "error" && (
        <div className="mt-4 space-y-3">
          <FeedbackMessage tone="error">
            {state.message} Não é possível determinar se há consentimento.
          </FeedbackMessage>
          <button
            type="button"
            onClick={() => {
              setLoaded(null);
              setRetry((n) => n + 1);
            }}
            className="rounded-lg border border-teal-700 px-4 py-2 text-sm font-semibold text-teal-700"
          >
            Tentar novamente
          </button>
        </div>
      )}
      {state.kind === "registered" && (
        <div className="mt-4 space-y-3">
          <FeedbackMessage tone="success">
            Consentimento registrado no PostgreSQL (RF10).
          </FeedbackMessage>
          <p className="text-sm text-slate-700">
            <strong>Data do aceite:</strong>{" "}
            {new Date(state.consent.acceptedAt).toLocaleString("pt-BR")}
          </p>
          <p className="text-xs text-slate-500">Registro: {state.consent.id}</p>
        </div>
      )}
      {state.kind === "none" && !canRegister && (
        <p className="mt-4 text-sm text-slate-600">
          Nenhum consentimento registrado. Este perfil possui somente permissão
          de consulta.
        </p>
      )}
      {state.kind === "none" && canRegister && (
        <form onSubmit={submit} className="mt-5 space-y-4">
          {saveError && (
            <FeedbackMessage tone="error">{saveError}</FeedbackMessage>
          )}
          <label className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
            <input
              type="checkbox"
              checked={confirmed}
              disabled={submitting}
              onChange={(event) => setConfirmed(event.target.checked)}
              className="mt-1 accent-teal-700"
            />
            <span>
              Confirmo que este é um{" "}
              <strong>aceite exclusivamente simulado</strong>, destinado a
              testes acadêmicos.
            </span>
          </label>
          {!confirmed && (
            <p className="text-xs text-amber-900">
              A confirmação é obrigatória para registrar o aceite fictício.
            </p>
          )}
          <button
            type="submit"
            disabled={!confirmed || submitting}
            className="rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            {submitting ? "Registrando..." : "Registrar aceite na API"}
          </button>
        </form>
      )}
    </>
  );

  if (onClose) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
        <section
          role="dialog"
          aria-modal="true"
          aria-labelledby="real-consent-title"
          className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl sm:p-8"
        >
          {contents}
        </section>
      </div>
    );
  }
  return (
    <section
      aria-label="Consentimento RF10"
      className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      {contents}
    </section>
  );
}
