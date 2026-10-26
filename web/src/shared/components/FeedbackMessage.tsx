import type { ReactNode } from "react";

type FeedbackMessageProps = {
  tone: "error" | "success";
  children: ReactNode;
  onDismiss?: () => void;
};

const styles = {
  error: "border-red-200 bg-red-50 text-red-800",
  success: "border-teal-200 bg-teal-50 text-teal-900",
};

export function FeedbackMessage({
  tone,
  children,
  onDismiss,
}: FeedbackMessageProps) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${styles[tone]}`}
    >
      <div className="min-w-0 flex-1">{children}</div>
      {onDismiss && (
        <button
          type="button"
          aria-label="Fechar mensagem"
          onClick={onDismiss}
          className="shrink-0 rounded-md px-2 py-1 font-semibold hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          Fechar
        </button>
      )}
    </div>
  );
}
