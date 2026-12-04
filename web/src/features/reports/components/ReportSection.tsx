import type { ReactNode } from "react";

type ReportSectionProps = {
  id: string;
  title: string;
  description?: string;
  children: ReactNode;
};

// Seção do relatório. Na impressão, evita quebrar a seção no meio da página.
export function ReportSection({ id, title, description, children }: ReportSectionProps) {
  return (
    <section
      aria-labelledby={id}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 print:break-inside-avoid print:shadow-none"
    >
      <h3 id={id} className="text-lg font-bold text-slate-800">
        {title}
      </h3>
      {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}