type ProgressBarProps = {
  label: string;
  percent: number; // 0 a 100
  colorClass?: string;
};

// Barra de progresso acessível (leitores de tela anunciam o percentual).
export function ProgressBar({ label, percent, colorClass = "bg-teal-600" }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
      className="h-3 w-full overflow-hidden rounded-full bg-slate-100"
    >
      <div className={`h-full rounded-full ${colorClass}`} style={{ width: `${clamped}%` }} />
    </div>
  );
}