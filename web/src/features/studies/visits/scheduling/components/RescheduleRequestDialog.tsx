import { useEffect, useRef, useState } from "react";
import { ApiHttpError } from "../../../../../shared/api/apiErrors";
import { useApiErrorHandler } from "../../../../auth/hooks/useApiErrorHandler";
import type {
  RescheduleDecision,
  RescheduleRequestResponse,
} from "../services/visitAttendanceApi";
import { formatDateTime } from "../types";

type Props = {
  request: RescheduleRequestResponse;
  participantName: string;
  visitName: string;
  currentScheduledAt: string;
  canApprove: boolean;
  onProcess: (decision: RescheduleDecision, decisionNote: string) => Promise<void>;
  onClose: () => void;
};

export function RescheduleRequestDialog({
  request,
  participantName,
  visitName,
  currentScheduledAt,
  canApprove: visitCanApprove,
  onProcess,
  onClose,
}: Props) {
  const handleError = useApiErrorHandler();
  const [openedAt] = useState(() => Date.now());
  const canApprove = visitCanApprove && new Date(request.proposedAt).getTime() > openedAt;
  const [decision, setDecision] =
    useState<RescheduleDecision>(canApprove ? "APROVAR" : "REJEITAR");
  const [decisionNote, setDecisionNote] = useState("");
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
          "button:not(:disabled), input:not(:disabled), textarea:not(:disabled)",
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
    if (!acknowledged || submitted.current || conflict || (decision === "APROVAR" && !canApprove) || decisionNote.length > 500) return;
    if (decision === "APROVAR" && new Date(request.proposedAt).getTime() <= Date.now()) {
      setError("A data proposta venceu. Selecione rejeitar ou feche o diálogo.");
      return;
    }
    submitted.current = true;
    setPending(true);
    setError(null);
    try {
      await onProcess(decision, decisionNote);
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
        aria-labelledby="reschedule-request-title"
        className="max-h-full w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
      >
        <h2
          id="reschedule-request-title"
          className="text-xl font-bold text-slate-900"
        >
          Processar solicitação de reagendamento
        </h2>
        <dl className="mt-5 grid gap-3 rounded-xl bg-slate-50 p-4 text-sm">
          <div>
            <dt className="font-semibold text-slate-500">Participante</dt>
            <dd>
              {participantName} ({request.participantCode || "—"})
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-slate-500">Visita</dt>
            <dd>{visitName}</dd>
          </div>
          <div>
            <dt className="font-semibold text-slate-500">Data atual</dt>
            <dd>{formatDateTime(currentScheduledAt)}</dd>
          </div>
          <div>
            <dt className="font-semibold text-slate-500">Data proposta</dt>
            <dd>{formatDateTime(request.proposedAt)}</dd>
          </div>
          <div>
            <dt className="font-semibold text-slate-500">Solicitada em</dt>
            <dd>{formatDateTime(request.requestedAt)}</dd>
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
              name="reschedule-decision"
              checked={decision === "APROVAR"}
              disabled={!canApprove}
              onChange={() => {
                setDecision("APROVAR");
                setAcknowledged(false);
              }}
            />{" "}
            Aprovar reagendamento
          </label>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="reschedule-decision"
              checked={decision === "REJEITAR"}
              onChange={() => {
                setDecision("REJEITAR");
                setAcknowledged(false);
              }}
            />{" "}
            Rejeitar solicitação
          </label>
        </fieldset>
        {!canApprove && <p className="mt-3 text-sm text-slate-600">A data proposta venceu ou a visita não está mais agendada. O pedido ainda pode ser rejeitado.</p>}
        <label className="mt-4 block text-sm font-semibold text-slate-700">
          Observação da decisão (opcional)
          <textarea
            value={decisionNote}
            maxLength={500}
            rows={3}
            disabled={pending || conflict}
            onChange={(event) => setDecisionNote(event.target.value)}
            className="mt-2 w-full rounded-xl border border-slate-300 p-3 font-normal"
          />
        </label>
        <p className="text-right text-xs text-slate-500">{decisionNote.length}/500</p>
        <p
          role="note"
          className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700"
        >
          {decision === "APROVAR"
            ? "A visita será atualizada para a data proposta e a confirmação anterior, se houver, será removida."
            : "A solicitação será registrada como rejeitada e a data da visita será preservada."}
        </p>
        <label className="mt-5 flex items-start gap-3 text-sm text-slate-800">
          <input
            type="checkbox"
            checked={acknowledged}
            disabled={pending || conflict}
            onChange={(event) => setAcknowledged(event.target.checked)}
            className="mt-0.5 h-4 w-4 accent-teal-700"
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
            disabled={!acknowledged || pending || conflict || (decision === "APROVAR" && !canApprove)}
            onClick={() => void confirm()}
            className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-40"
          >
            {pending ? "Processando..." : "Confirmar decisão"}
          </button>
        </div>
      </div>
    </div>
  );
}
