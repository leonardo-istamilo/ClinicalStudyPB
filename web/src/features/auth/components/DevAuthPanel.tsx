import { useState } from "react";
import type { UserRole } from "../../users/types";
import { useAuth } from "../context/AuthContext";

const profileOptions: { value: UserRole; label: string }[] = [
  { value: "ADMIN", label: "Administrador" },
  { value: "COORDENADOR", label: "Coordenador" },
  { value: "PESQUISADOR", label: "Pesquisador" },
  { value: "PARTICIPANTE", label: "Participante" },
];

// A unica interface de simulacao, renderizada somente em modo DEV pelo App.
export function DevAuthPanel() {
  const [role, setRole] = useState<UserRole>("ADMIN");
  const { user, status, isAuthenticated, startDemoSession, clearDemoSession } =
    useAuth();

  return (
    <details className="fixed bottom-4 right-4 z-50 w-[min(23rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-teal-200 bg-white shadow-xl">
      <summary className="cursor-pointer bg-teal-50 px-4 py-3 text-sm font-bold text-teal-900">
        Teste de contexto (somente DEV)
      </summary>
      <div className="space-y-3 p-4 text-sm text-slate-700">
        <p className="text-xs leading-relaxed text-slate-600">
          Simula apenas o estado React. Nao autentica, nao gera token e nao
          protege rotas.
        </p>
        <div aria-live="polite" className="rounded-lg bg-slate-50 p-3">
          <p>
            <strong>Estado:</strong> {status}
          </p>
          <p>
            <strong>Autenticacao real:</strong>{" "}
            {isAuthenticated ? "sim" : "nao"}
          </p>
          <p>
            <strong>Usuario:</strong> {user?.name ?? "nenhum"}
          </p>
          <p>
            <strong>Perfil:</strong> {user?.role ?? "nenhum"}
          </p>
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
        <p className="text-xs text-amber-800">
          As rotas ainda nao sao protegidas. Isso sera feito na Task #3297.
        </p>
      </div>
    </details>
  );
}
