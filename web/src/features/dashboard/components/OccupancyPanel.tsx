import { formatRate } from "../dashboardUtils";
import type { ParticipantIndicators } from "../types";
import { ProgressBar } from "./ProgressBar";

type OccupancyPanelProps = {
  participants: ParticipantIndicators;
};

export function OccupancyPanel({ participants }: OccupancyPanelProps) {
  const { limit, active, withdrawn, totalIncluded, remainingSlots, occupancyRate } = participants;
  return (
    <section
      aria-labelledby="dashboard-occupancy"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <h3 id="dashboard-occupancy" className="text-lg font-bold text-slate-800">
        Ocupação das vagas
      </h3>
      <p className="mt-1 text-sm text-slate-500">
        Inclusões registradas em relação ao limite do estudo, incluindo participantes retirados.
      </p>

      {limit > 0 ? (
        <div className="mt-4">
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="font-medium text-slate-700">
              {totalIncluded} de {limit} {limit === 1 ? "vaga ocupada" : "vagas ocupadas"}
            </span>
            <strong className="tabular-nums text-slate-800">{formatRate(occupancyRate)}</strong>
          </div>
          <div className="mt-1.5">
            <ProgressBar label="Ocupação das vagas" percent={occupancyRate} />
          </div>
          <p className="mt-2 text-xs text-slate-500">
            {remainingSlots === 1 ? "Resta 1 vaga" : `Restam ${remainingSlots} vagas`}
          </p>
        </div>
      ) : (
        <p className="mt-4 text-sm text-slate-500">
          O limite de participantes não está definido para este estudo.
        </p>
      )}

      <p className="mt-4 border-t border-slate-100 pt-3 text-sm text-slate-600">
        Incluídos no total: <strong className="text-slate-800">{totalIncluded}</strong>{" "}
        ({active} {active === 1 ? "ativo" : "ativos"} · {withdrawn}{" "}
        {withdrawn === 1 ? "retirado" : "retirados"})
      </p>
    </section>
  );
}
