import { useState } from "react";
import { apiErrorFromResponse } from "../../../shared/api/apiErrors";
import { useApiErrorHandler } from "../hooks/useApiErrorHandler";

/** Ferramenta de teste local: NÃO envia requisições ao servidor. */
export function DevHttpErrorPanel() {
  const handleApiError = useApiErrorHandler();
  const [feedback, setFeedback] = useState<string | null>(null);

  async function simulate(status: 401 | 403 | 500) {
    if (!import.meta.env.DEV) return;
    const fakeResponse = new Response(
      JSON.stringify({ message: "Resposta de teste" }),
      { status, headers: { "Content-Type": "application/json" } },
    );
    const error = await apiErrorFromResponse(fakeResponse);
    setFeedback(handleApiError(error));
  }

  return (
    <section
      aria-label="Simulação de respostas HTTP"
      className="mx-5 mt-5 rounded-xl border border-dashed border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 sm:mx-8"
    >
      <p className="font-semibold">Teste de erros HTTP (somente DEV)</p>
      <p className="mt-1 text-xs">
        Simula uma resposta HTTP, sem chamar o backend. Em uma API real, use
        assertApiResponse() após fetch() e encaminhe o erro para
        useApiErrorHandler().
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => void simulate(401)}
          className="rounded-lg bg-amber-800 px-3 py-2 font-semibold text-white hover:bg-amber-900"
        >
          Simular 401
        </button>
        <button
          type="button"
          onClick={() => void simulate(403)}
          className="rounded-lg bg-amber-800 px-3 py-2 font-semibold text-white hover:bg-amber-900"
        >
          Simular 403
        </button>
        <button
          type="button"
          onClick={() => void simulate(500)}
          className="rounded-lg border border-amber-800 px-3 py-2 font-semibold hover:bg-amber-100"
        >
          Simular 500
        </button>
      </div>
      {feedback && (
        <p role="alert" className="mt-3 rounded-lg bg-white p-3">
          {feedback}
        </p>
      )}
    </section>
  );
}
