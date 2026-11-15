// Cada situação tem cor E símbolo, para não depender só da cor.
export function ParticipationBadge({ withdrawn }: { withdrawn: boolean }) {
  return withdrawn ? (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
      <span aria-hidden="true">✕</span>
      Retirado
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
      <span aria-hidden="true">●</span>
      Ativo
    </span>
  );
}
