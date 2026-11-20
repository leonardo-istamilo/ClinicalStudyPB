import { useEffect, useRef, useState } from "react";
import { useApiErrorHandler } from "../../../../auth/hooks/useApiErrorHandler";
import {
  formatDateTime,
  statusLabels,
  type ScheduledVisitStatus,
} from "../types";
import { ScheduledVisitStatusBadge } from "./ScheduledVisitStatusBadge";

export type VisitStatusTarget = Exclude<ScheduledVisitStatus, "AGENDADA">;

const copy: Record<VisitStatusTarget, { title: string; question: string; confirm: string }> = {
  REALIZADA: {
    title: "Registrar realização da visita",
    question: "Confirmar que esta visita foi realizada?",
    confirm: "Confirmar realização",
  },
  AUSENTE: {
    title: "Registrar ausência do participante",
    question: "Confirmar que o participante não compareceu a esta visita?",
    confirm: "Confirmar ausência",
  },
  CANCELADA: {
    title: "Cancelar visita",
    question: "Confirmar o cancelamento desta visita?",
    confirm: "Cancelar visita",
  },
};

type Props = {
  participantName: string;
  visitName: string;
  scheduledAt: string;
  target: VisitStatusTarget;
  demo: boolean;
  onConfirm: () => Promise<void>;
  onSuccess: () => void;
  onClose: () => void;
};

export function VisitStatusDialog({
  participantName,
  visitName,
  scheduledAt,
  target,
  demo,
  onConfirm,
  onSuccess,
  onClose,
}: Props) {
  const handleError = useApiErrorHandler();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const text = copy[target];

  useEffect(() => {
    // Foco na opção segura (voltar): evita confirmar sem querer com Enter.
    backRef.current?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !pending) onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [pending, onClose]);

  async function confirm() {
    setPending(true);
    setError(null);
    try {
      await onConfirm();
      onSuccess();
    } catch (cause) {
      setError(handleError(cause));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="visit-status-title"
        className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
      >
        <h2 id="visit-status-title" className="text-xl font-bold text-slate-900">
          {text.title}
        </h2>
        <p className="mt-2 text-sm text-slate-600">{text.question}</p>

        <dl className="mt-5 grid gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold uppercase text-slate-400">Participante</dt>
            <dd className="mt-1 font-medium text-slate-800">{participantName}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-slate-400">Visita</dt>
            <dd className="mt-1 font-medium text-slate-800">{visitName}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-slate-400">Data e horário</dt>
            <dd className="mt-1 text-slate-700">{formatDateTime(scheduledAt)}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-slate-400">Situação</dt>
            <dd className="mt-1 flex flex-wrap items-center gap-2">
              <ScheduledVisitStatusBadge status="AGENDADA" />
              <span aria-hidden="true">→</span>
              <ScheduledVisitStatusBadge status={target} />
            </dd>
          </div>
        </dl>

        <p className="mt-4 text-xs text-slate-500" role="note">
          {demo
            ? "Simulação: a alteração fica apenas em memória. "
            : "A alteração é gravada no sistema e fica registrada no histórico da visita. "}
          Depois de registrada como {statusLabels[target].toLowerCase()}, a visita não pode
          mais ser alterada.
        </p>

        {error && (
          <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
            {error}
          </p>
        )}

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            ref={backRef}
            type="button"
            onClick={onClose}
            disabled={pending}
            className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            Voltar
          </button>
          <button
            type="button"
            onClick={() => void confirm()}
            disabled={pending}
            className={`rounded-xl px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60 ${
              target === "CANCELADA" ? "bg-red-700 hover:bg-red-800" : "bg-teal-700 hover:bg-teal-800"
            }`}
          >
            {pending ? "Salvando..." : text.confirm}
          </button>
        </div>
      </div>
    </div>
  );
}
