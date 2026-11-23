import { useEffect, useRef, useState } from "react";
import { useApiErrorHandler } from "../../../auth/hooks/useApiErrorHandler";
import type { SchedulableParticipant } from "../../visits/scheduling/types";
import { formatWithdrawalDate } from "../types";
import { ParticipationBadge } from "./ParticipationBadge";

type Props = {
  participant: SchedulableParticipant;
  studyTitle: string;
  demo: boolean;
  onConfirm: () => Promise<void>;
  onSuccess: () => void;
  onClose: () => void;
};

export function WithdrawalDialog({
  participant,
  studyTitle,
  demo,
  onConfirm,
  onSuccess,
  onClose,
}: Props) {
  const handleError = useApiErrorHandler();
  const [acknowledged, setAcknowledged] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  // Trava síncrona: impede um segundo envio antes de o React atualizar o estado.
  const submitted = useRef(false);

  useEffect(() => {
    // Foco na opção segura (Voltar): Enter logo após abrir não registra a retirada.
    backRef.current?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !pending) onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [pending, onClose]);

  const canConfirm = acknowledged && !pending;

  async function confirm() {
    if (!canConfirm || submitted.current) return;
    submitted.current = true;
    setPending(true);
    setError(null);
    try {
      await onConfirm();
      onSuccess();
    } catch (cause) {
      submitted.current = false; // permite tentar de novo após um erro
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
        aria-labelledby="withdrawal-title"
        className="max-h-full w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
      >
        <h2 id="withdrawal-title" className="text-xl font-bold text-slate-900">
          Registrar retirada de participante
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Confira os dados abaixo antes de registrar a retirada.
        </p>

        <dl className="mt-5 grid gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold uppercase text-slate-400">Participante</dt>
            <dd className="mt-1 font-medium text-slate-800">{participant.name}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-slate-400">Identificador</dt>
            <dd className="mt-1 text-slate-700">{participant.code || "—"}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs font-semibold uppercase text-slate-400">Estudo</dt>
            <dd className="mt-1 text-slate-700">{studyTitle}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-slate-400">Incluído em</dt>
            <dd className="mt-1 text-slate-700">{formatWithdrawalDate(participant.includedAt)}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-slate-400">Situação atual</dt>
            <dd className="mt-1">
              <ParticipationBadge withdrawn={false} />
            </dd>
          </div>
        </dl>

        <p
          role="note"
          className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
        >
          A retirada encerra a participação neste estudo e não pode ser desfeita. As visitas ainda
          agendadas serão canceladas e as demais permanecem no histórico. A data do registro será
          hoje ({new Date().toLocaleDateString("pt-BR")}).
        </p>
        <p className="mt-2 text-xs text-slate-500">
          {demo
            ? "Simulação: o registro fica apenas em memória."
            : "O registro é gravado no sistema e a situação permanece após atualizar a página."}
        </p>

        <label className="mt-5 flex cursor-pointer items-start gap-3 text-sm text-slate-800">
          <input
            type="checkbox"
            checked={acknowledged}
            onChange={(event) => setAcknowledged(event.target.checked)}
            disabled={pending}
            className="mt-0.5 h-4 w-4 shrink-0 accent-red-700"
          />
          <span>
            Confirmo que o participante solicitou a retirada deste estudo e que os dados acima
            estão corretos.
          </span>
        </label>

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
            disabled={!canConfirm}
            className="rounded-xl bg-red-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {pending ? "Registrando..." : "Registrar retirada"}
          </button>
        </div>
      </div>
    </div>
  );
}
