type Tone = "teal" | "sky" | "emerald" | "amber";

type IndicatorCardProps = {
  label: string;
  value: number;
  hint?: string;
  tone?: Tone;
};

const accent: Record<Tone, string> = {
  teal: "border-l-teal-600",
  sky: "border-l-sky-500",
  emerald: "border-l-emerald-500",
  amber: "border-l-amber-500",
};

// Cartão de um indicador: nome, valor em destaque e uma linha de apoio.
export function IndicatorCard({ label, value, hint, tone = "teal" }: IndicatorCardProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className={`rounded-2xl border border-l-4 border-slate-200 bg-white p-5 shadow-sm ${accent[tone]}`}
    >
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-bold tabular-nums text-slate-900">{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}