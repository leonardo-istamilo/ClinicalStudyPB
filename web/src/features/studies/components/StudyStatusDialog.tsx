import { useEffect, useRef, useState, type FormEvent } from "react";
import { useApiErrorHandler } from "../../auth/hooks/useApiErrorHandler";
import { StudyStatusBadge } from "./StudyBadges";
import { studyStatusLabels } from "../studyStatus";
import {
  getDemoNextStatuses,
  getPossibleStatusTargets,
} from "../studyTransitions";
import type { Study, StudyStatus } from "../types";

type Props = {
  study: Study;
  demo: boolean;
  apiEnabled: boolean;
  onConfirm: (target: StudyStatus) => Promise<void>;
  onSuccess: (target: StudyStatus) => void;
  onClose: () => void;
};

export function StudyStatusDialog({
  study,
  demo,
  apiEnabled,
  onConfirm,
  onSuccess,
  onClose,
}: Props) {
  const handleError = useApiErrorHandler();
  const targets = demo
    ? getDemoNextStatuses(study.status)
    : getPossibleStatusTargets(study.status);
  const [target, setTarget] = useState<StudyStatus | "">(targets[0] ?? "");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const selectRef = useRef<HTMLSelectElement>(null);

  useEffect(() => {
    selectRef.current?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !pending) onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [pending, onClose]);

  const canSubmit = (demo || apiEnabled) && !pending && target !== "";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit || !target) return;
    setPending(true);
    setError(null);
    try {
      await onConfirm(target);
      onSuccess(target);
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
        aria-labelledby="status-dialog-title"
        className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="status-dialog-title"
              className="text-xl font-bold text-slate-900"
            >
              Alterar estado do estudo
            </h2>
            <p className="mt-1 text-sm text-slate-600">{study.title}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={pending}
            aria-label="Fechar janela"
            className="rounded-lg border px-3 py-1.5 text-slate-600 disabled:opacity-40"
          >
            ✕
          </button>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl bg-slate-50 p-4">
          <span className="text-sm text-slate-600">Estado atual:</span>
          <StudyStatusBadge status={study.status} />
        </div>

        <form
          className="mt-5 space-y-4"
          onSubmit={(event) => void submit(event)}
        >
          {demo ? (
            <p
              className="rounded-lg bg-teal-50 px-3 py-2 text-xs text-teal-800"
              role="note"
            >
              Simulação DEV: a mudança será mantida apenas em memória. A
              sequência demonstrativa não representa a matriz oficial do
              backend.
            </p>
          ) : !apiEnabled ? (
            <p
              role="status"
              className="rounded-lg bg-amber-50 px-3 py-3 text-sm text-amber-900"
            >
              Alteração indisponível nesta versão da API. O contrato do RF07
              deve ser confirmado com Alissom antes de habilitar o envio ao
              servidor.
            </p>
          ) : (
            <p className="text-xs text-slate-500">
              O backend valida as transições permitidas e as permissões do
              usuário.
            </p>
          )}

          {targets.length ? (
            <div>
              <label
                htmlFor="next-study-status"
                className="block text-sm font-semibold text-slate-800"
              >
                Novo estado
              </label>
              <select
                id="next-study-status"
                ref={selectRef}
                value={target}
                onChange={(event) =>
                  setTarget(event.target.value as StudyStatus)
                }
                disabled={pending || (!demo && !apiEnabled)}
                className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm disabled:bg-slate-100"
              >
                {targets.map((status) => (
                  <option key={status} value={status}>
                    {studyStatusLabels[status]}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <p role="status" className="text-sm text-slate-600">
              Este estudo não possui próxima transição na sequência
              demonstrativa.
            </p>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800"
            >
              {error}
            </p>
          )}

          <div className="flex flex-wrap justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={pending}
              className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold disabled:opacity-40"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!canSubmit}
              className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              {pending ? "Salvando..." : "Confirmar alteração"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
