import { useState } from "react";
import type { UserRole } from "../../users/types";
import { useAuth } from "../context/AuthContext";

const profileOptions: { value: UserRole; label: string }[] = [
  { value: "ADMIN", label: "Administrador" },
  { value: "COORDENADOR", label: "Coordenador" },
  { value: "PESQUISADOR", label: "Pesquisador" },
  { value: "PARTICIPANTE", label: "Participante" },
];

type DevAuthPanelProps = {
  onNavigate: (path: string) => void;
};

// Painel montado somente em DEV. Navegacao pelo router preserva o estado em memoria.
export function DevAuthPanel({ onNavigate }: DevAuthPanelProps) {
  const [role, setRole] = useState<UserRole>("ADMIN");
  const { user, status, isAuthenticated, startDemoSession, clearDemoSession } =
    useAuth();

  return (
    <details className="fixed bottom-4 right-4 z-50 w-[min(23rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-teal-200 bg-white shadow-xl">
      <summary className="cursor-pointer bg-teal-50 px-4 py-3 text-sm font-bold text-teal-900">
        Teste de permissoes (somente DEV)
      </summary>
      <div className="space-y-3 p-4 text-sm text-slate-700">
        <p className="text-xs leading-relaxed text-slate-600">
          Simula o perfil so no React. Nao autentica nem substitui o controle de
          acesso da API. Use os botoes abaixo para navegar sem recarregar.
        </p>
        <div aria-live="polite" className="rounded-lg bg-slate-50 p-3">
          <p><strong>Estado:</strong> {status}</p>
          <p><strong>Autenticacao real:</strong> {isAuthenticated ? "sim" : "nao"}</p>
          <p><strong>Usuario:</strong> {user?.name ?? "nenhum"}</p>
          <p><strong>Perfil:</strong> {user?.role ?? "nenhum"}</p>
        </div>
        <label htmlFor="demo-auth-role" className="block font-semibold">
          Perfil ficticio
        </label>
        <select
          id="demo-auth-role"
          value={role}
          onChange={(event) => setRole(event.target.value as UserRole)}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
        >
          {profileOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => startDemoSession(role)}
            className="rounded-lg bg-teal-700 px-3 py-2 font-semibold text-white hover:bg-teal-800"
          >
            Simular perfil
          </button>
          <button
            type="button"
            onClick={clearDemoSession}
            className="rounded-lg border border-slate-300 px-3 py-2 font-semibold hover:bg-slate-50"
          >
            Limpar simulacao
          </button>
        </div>
        <div className="border-t border-slate-200 pt-3">
          <p className="mb-2 text-xs font-semibold text-slate-600">
            Navegacao sem recarregar (mantem o perfil demonstrativo):
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => onNavigate("/login")} className="rounded-lg border border-slate-300 px-3 py-2 text-xs hover:bg-slate-50">
              Login
            </button>
            <button type="button" onClick={() => onNavigate("/users")} className="rounded-lg border border-slate-300 px-3 py-2 text-xs hover:bg-slate-50">
              Usuarios
            </button>
            <button type="button" onClick={() => onNavigate("/studies")} className="rounded-lg border border-slate-300 px-3 py-2 text-xs hover:bg-slate-50">
              Estudos
            </button>
          </div>
        </div>
        <p className="text-xs text-amber-800">
          O perfil demo so libera as rotas em desenvolvimento. No build de
          producao, elas exigirao uma sessao autenticada pela API.
        </p>
      </div>
    </details>
  );
}
