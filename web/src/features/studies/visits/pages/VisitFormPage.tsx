import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../../auth/context/AuthContext";
import { useApiErrorHandler } from "../../../auth/hooks/useApiErrorHandler";
import { VisitForm } from "../components/VisitForm";
import { useVisits } from "../context/VisitsContext";
import type { PlannedVisit } from "../types";
import {
  emptyVisitForm,
  toVisitPayload,
  visitToFormValues,
} from "../validation/VisitValidation";
import type { VisitFormValues } from "../validation/VisitValidation";

type VisitFormPageProps = { mode: "create" | "edit" };

export function VisitFormPage({ mode }: VisitFormPageProps) {
  const { studyId = "", visitId } = useParams();
  const { getVisits, getState, loadVisits } = useVisits();
  const listPath = `/studies/${studyId}/visits`;

  useEffect(() => {
    if (mode !== "edit") return;
    const controller = new AbortController();
    void loadVisits(studyId, controller.signal);
    return () => controller.abort();
  }, [mode, studyId, loadVisits]);
 
  const { loading, error } = getState(studyId);

  const editingVisit =
    mode === "edit" ? getVisits(studyId).find((visit) => visit.id === visitId) : undefined;

  if (mode === "edit" && loading && !editingVisit) {
      return (
        <main role="status" className="p-8">
          Carregando visita...
        </main>
      );
    }
  
  if (mode === "edit" && !editingVisit) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12 text-center sm:px-8">
        <h1 className="text-2xl font-bold text-slate-900">
          {error ? "Não foi possível carregar a visita" : "Visita não encontrada"}
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          {error ?? "A visita solicitada não existe ou foi removida."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {error && (
            <button
              type="button"
              onClick={() => void loadVisits(studyId)}
              className="rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800"
            >
              Tentar novamente
            </button>
          )}
          <Link
            to={listPath}
            className="inline-block rounded-xl border border-teal-700 px-5 py-3 text-sm font-semibold text-teal-700 hover:bg-teal-50"
          >
            Voltar para visitas
          </Link>
        </div>
      </main>
    );
  }

  // Remonta o editor ao trocar de registro, evitando reutilizar campos antigos.
  return (
    <VisitFormEditor
      key={`${mode}:${studyId}:${visitId ?? "new"}`}
      mode={mode}
      studyId={studyId}
      editingVisit={editingVisit}
    />
  );
}

function VisitFormEditor({
  mode,
  studyId,
  editingVisit,
}: VisitFormPageProps & { studyId: string; editingVisit?: PlannedVisit }) {
  const isEdit = mode === "edit";
  const navigate = useNavigate();
  const { isDemo } = useAuth();
  const { createVisit, updateVisit } = useVisits();
  const handleApiError = useApiErrorHandler();
  const [submitting, setSubmitting] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);
  const listPath = `/studies/${studyId}/visits`;

  async function handleSubmit(values: VisitFormValues) {
    setSubmitting(true);
    setRequestError(null);
    try {
      const payload = toVisitPayload(values);
      if (isEdit && editingVisit) {
        await updateVisit(studyId, editingVisit.id, payload);
      } else if (!isEdit) {
        await createVisit(studyId, payload);
      }
      const done = isEdit ? "atualizada" : "cadastrada";
      navigate(listPath, {
        replace: true,
        state: {
          notice: isDemo
            ? `Visita ${done} nesta demonstração (somente em memória).`
            : `Visita ${done} com sucesso.`,
        },
      });
    } catch (err) {
      setRequestError(handleApiError(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-8 lg:py-10">
      <Link to={listPath} className="text-sm font-medium text-teal-700 hover:underline">
        ← Voltar para visitas
      </Link>
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
        {isEdit ? "Editar visita" : "Nova visita"}
      </h1>
      <p className="mt-2 text-sm text-slate-500 sm:text-base">
        {isEdit
          ? "Atualize os dados da visita prevista."
          : "Cadastre uma visita prevista do protocolo. As atividades são adicionadas depois, na listagem."}
      </p>

      <div className="mt-6">
        <VisitForm
          initialValues={editingVisit ? visitToFormValues(editingVisit) : emptyVisitForm}
          submitLabel={isEdit ? "Salvar alterações" : "Cadastrar visita"}
          cancelTo={listPath}
          submitting={submitting}
          requestError={requestError}
          onSubmit={handleSubmit}
        />
      </div>
    </main>
  );
}