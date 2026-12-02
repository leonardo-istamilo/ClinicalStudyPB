import type { RescheduleRequestResponse, VisitConfirmationResponse } from "../services/visitAttendanceApi";
import { formatDateTime } from "../types";

const labels = {
  PENDENTE: "Reagendamento pendente",
  APROVADA: "Reagendamento aprovado",
  REJEITADA: "Reagendamento rejeitado",
} as const;

type Props = {
  confirmation?: VisitConfirmationResponse;
  requests: RescheduleRequestResponse[];
  ready: boolean;
  loading: boolean;
  demo: boolean;
  canProcess: boolean;
  onProcess: (request: RescheduleRequestResponse) => void;
};

export function VisitAttendanceCell({ confirmation, requests, ready, loading, demo, canProcess, onProcess }: Props) {
  if (demo) return <span className="text-xs text-slate-500">Disponível na sessão real</span>;
  if (!ready) return <span className="text-xs text-slate-500">{loading ? "Consultando..." : "Dados indisponíveis"}</span>;
  return (
    <div className="min-w-52 space-y-3 text-xs">
      {confirmation ? (
        <div className="text-teal-800">
          <p className="font-semibold">Presença confirmada</p>
          <p>{formatDateTime(confirmation.confirmedAt)}</p>
          {confirmation.note && <p className="whitespace-pre-wrap wrap-break-word">{confirmation.note}</p>}
        </div>
      ) : <p className="text-slate-500">Sem confirmação registrada</p>}
      {requests.length === 0 && <p className="text-slate-500">Nenhuma solicitação</p>}
      {requests.map((request) => (
        <div key={request.id} className="space-y-1 border-t border-slate-100 pt-2">
          <p className={`font-semibold ${request.status === "PENDENTE" ? "text-amber-800" : "text-slate-700"}`}>
            {labels[request.status]}
          </p>
          <p>Proposta: {formatDateTime(request.proposedAt)}</p>
          <p className="text-slate-500">Solicitada em {formatDateTime(request.requestedAt)}</p>
          <p className="whitespace-pre-wrap wrap-break-word">Motivo: {request.reason || "Não informado"}</p>
          {request.processedAt && <p>Processada em {formatDateTime(request.processedAt)}</p>}
          {request.decisionNote && <p className="whitespace-pre-wrap wrap-break-word">Observação: {request.decisionNote}</p>}
          {canProcess && request.status === "PENDENTE" && (
            <button type="button" onClick={() => onProcess(request)} className="rounded-lg border border-teal-200 px-3 py-1.5 font-semibold text-teal-700 hover:bg-teal-50">
              Processar solicitação
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
