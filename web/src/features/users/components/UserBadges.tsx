import type { UserRole } from "../types";

const roleLabels: Record<UserRole, string> = {
  ADMIN: "Administrador",
  PESQUISADOR: "Pesquisador",
  COORDENADOR: "Coordenador",
  PARTICIPANTE: "Participante",
};

const roleColors: Record<UserRole, string> = {
  ADMIN: "bg-blue-50 text-blue-700",
  PESQUISADOR: "bg-violet-50 text-violet-700",
  COORDENADOR: "bg-amber-50 text-amber-800",
  PARTICIPANTE: "bg-emerald-50 text-emerald-700",
};

export function UserRoleBadge({ role }: { role: UserRole }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${roleColors[role]}`}
    >
      {roleLabels[role]}
    </span>
  );
}

export function UserStatusBadge({ active }: { active: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${active ? "bg-emerald-600" : "bg-slate-400"}`}
      />
      {active ? "Ativo" : "Inativo"}
    </span>
  );
}
