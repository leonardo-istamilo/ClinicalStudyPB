import { useEffect, useRef, useState } from "react";
import { ApiHttpError } from "../../../../shared/api/apiErrors";
import { useApiErrorHandler } from "../../../auth/hooks/useApiErrorHandler";
import type {
  WithdrawalRequestDecision,
  WithdrawalRequestResponse,
} from "../services/withdrawalRequestsApi";
import { formatWithdrawalDate } from "../types";

type Props = {
  request: WithdrawalRequestResponse;
  participantName: string;
  studyTitle: string;
  onProcess: (decision: WithdrawalRequestDecision) => Promise<void>;
  onClose: () => void;
};

export function WithdrawalRequestDialog({
  request,
  participantName,
  studyTitle,
  onProcess,
  onClose,
}: Props) {
  const handleError = useApiErrorHandler();
  const [decision, setDecision] =
    useState<WithdrawalRequestDecision>("APROVAR");
  const [acknowledged, setAcknowledged] = useState(false);
  const [pending, setPending] = useState(false);
  const [conflict, setConflict] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submitted = useRef(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previous = document.activeElement;
    backRef.current?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !submitted.current) closeRef.current();
      if (event.key === "Tab") {
        const elements = dialogRef.current?.querySelectorAll<HTMLElement>(
          "button:not(:disabled), input:not(:disabled)",
        );
        if (!elements?.length) {
          event.preventDefault();
          return;
        }
        const first = elements[0];
        const last = elements[elements.length - 1];
        if (!dialogRef.current?.contains(document.activeElement)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        } else if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      if (previous instanceof HTMLElement && previous.isConnected)
        previous.focus();
    };
  }, []);

  async function confirm() {
    if (!acknowledged || submitted.current || conflict) return;
    submitted.current = true;
    setPending(true);
    setError(null);
    try {
      await onProcess(decision);
    } catch (cause) {
      if (
        cause instanceof ApiHttpError &&
        (cause.status === 409 || cause.status === 404)
      )
        setConflict(true);
      setError(handleError(cause));
    } finally {
      submitted.current = false;
      setPending(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="withdrawal-request-title"
        className="max-h-full w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
      >
        <h2
          id="withdrawal-request-title"
          className="text-xl font-bold text-slate-900"
        >
          Processar solicitação de retirada
        </h2>
        <dl className="mt-5 grid gap-3 rounded-xl bg-slate-50 p-4 text-sm">
          <div>
            <dt className="font-semibold text-slate-500">Participante</dt>
            <dd>
              {participantName} ({request.participantCode || "—"})
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-slate-500">Estudo</dt>
            <dd>{studyTitle}</dd>
          </div>
          <div>
            <dt className="font-semibold text-slate-500">Solicitada em</dt>
            <dd>{formatWithdrawalDate(request.requestedAt)}</dd>
          </div>
          <div>
            <dt className="font-semibold text-slate-500">Motivo</dt>
            <dd className="whitespace-pre-wrap wrap-break-word">
              {request.reason || "Não informado"}
            </dd>
          </div>
        </dl>
        <fieldset
          disabled={pending || conflict}
          className="mt-5 space-y-2 text-sm text-slate-800"
        >
          <legend className="mb-2 font-semibold">Decisão</legend>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="withdrawal-decision"
              checked={decision === "APROVAR"}
              onChange={() => {
                setDecision("APROVAR");
                setAcknowledged(false);
              }}
            />{" "}
            Efetivar retirada
          </label>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="withdrawal-decision"
              checked={decision === "REJEITAR"}
              onChange={() => {
                setDecision("REJEITAR");
                setAcknowledged(false);
              }}
            />{" "}
            Rejeitar solicitação
          </label>
        </fieldset>
        <p
          role="note"
          className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
        >
          {decision === "APROVAR"
            ? "A retirada é definitiva. As visitas ainda agendadas serão canceladas e o histórico será preservado."
            : "A solicitação será registrada como rejeitada e a participação não será encerrada por esta ação."}
        </p>
        <label className="mt-5 flex items-start gap-3 text-sm text-slate-800">
          <input
            type="checkbox"
            checked={acknowledged}
            disabled={pending || conflict}
            onChange={(event) => setAcknowledged(event.target.checked)}
            className="mt-0.5 h-4 w-4 accent-red-700"
          />
          Confirmo a decisão selecionada.
        </label>
        {error && (
          <p
            role="alert"
            className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800"
          >
            {error}
            {conflict && " Feche o diálogo e confira os dados atualizados."}
          </p>
        )}
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            ref={backRef}
            type="button"
            disabled={pending}
            onClick={onClose}
            className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            Voltar
          </button>
          <button
            type="button"
            disabled={!acknowledged || pending || conflict}
            onClick={() => void confirm()}
            className="rounded-xl bg-red-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-40"
          >
            {pending ? "Processando..." : "Confirmar decisão"}
          </button>
        </div>
      </div>
    </div>
  );
}
