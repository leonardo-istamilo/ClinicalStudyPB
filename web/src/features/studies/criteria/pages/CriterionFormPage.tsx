import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useAuth } from "../../../auth/context/AuthContext";
import { useApiErrorHandler } from "../../../auth/hooks/useApiErrorHandler";
import { CriterionForm } from "../components/CriterionForm";
import { useCriteria } from "../context/CriteriaContext";
import type { Criterion, CriterionType } from "../types";
import {
  criterionToFormValues,
  emptyCriterionForm,
  toCriterionPayload,
} from "../validation/CriterionValidation";
import type { CriterionFormValues } from "../validation/CriterionValidation";

type CriterionFormPageProps = { mode: "create" | "edit" };

function parseType(value: string | null): CriterionType | "" {
  return value === "INCLUSAO" || value === "EXCLUSAO" ? value : "";
}

export function CriterionFormPage({ mode }: CriterionFormPageProps) {
  const { studyId = "", criterionId } = useParams();
  const { getCriteria, getState, loadCriteria } = useCriteria();
  const criteria = getCriteria(studyId);

  useEffect(() => {
    if (mode !== "edit") return;
    const controller = new AbortController();
    void loadCriteria(studyId, controller.signal);
    return () => controller.abort();
  }, [mode, studyId, loadCriteria]);
 
  const { loading, error } = getState(studyId);
  
  const editingCriterion =
    mode === "edit" ? criteria.find((criterion) => criterion.id === criterionId) : undefined;

  const listPath = `/studies/${studyId}/criteria`;

  if (mode === "edit" && loading && !editingCriterion) {
    return (
      <main role="status" className="p-8">
        Carregando critério...
      </main>
    );
  }

  if (mode === "edit" && !editingCriterion) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12 text-center sm:px-8">
        <h1 className="text-2xl font-bold text-slate-900">
          {error ? "Não foi possível carregar o critério" : "Critério não encontrado"}
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          {error ?? "O critério solicitado não existe ou foi removido."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {error && (
            <button
              type="button"
              onClick={() => void loadCriteria(studyId)}
              className="rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800"
            >
              Tentar novamente
            </button>
          )}
          <Link
            to={listPath}
            className="inline-block rounded-xl border border-teal-700 px-5 py-3 text-sm font-semibold text-teal-700 hover:bg-teal-50"
          >
            Voltar para critérios
          </Link>
        </div>
      </main>
    );
  }

  // Remonta o editor ao trocar de registro, evitando reutilizar campos antigos.
  return (
    <CriterionFormEditor
      key={`${mode}:${studyId}:${criterionId ?? "new"}`}
      mode={mode}
      studyId={studyId}
      editingCriterion={editingCriterion}
    />
  );
}

function CriterionFormEditor({
  mode,
  studyId,
  editingCriterion,
}: CriterionFormPageProps & {
  studyId: string;
  editingCriterion?: Criterion;
}) {
  const isEdit = mode === "edit";
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isDemo } = useAuth();
  const { createCriterion, updateCriterion } = useCriteria();
  const handleApiError = useApiErrorHandler();
  const [submitting, setSubmitting] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);
  const listPath = `/studies/${studyId}/criteria`;

  const initialValues: CriterionFormValues = editingCriterion
    ? criterionToFormValues(editingCriterion)
    : emptyCriterionForm(parseType(searchParams.get("type")));

  async function handleSubmit(values: CriterionFormValues) {
    setSubmitting(true);
    setRequestError(null);
    try {
      const payload = toCriterionPayload(values);
      if (isEdit && editingCriterion) {
        await updateCriterion(studyId, editingCriterion.id, payload);
      } else if (!isEdit) {
        await createCriterion(studyId, payload);
      }
      const done = isEdit ? "atualizado" : "cadastrado";
      navigate(listPath, {
        replace: true,
        state: {
          notice: isDemo
            ? `Critério ${done} nesta demonstração (somente em memória).`
            : `Critério ${done} com sucesso.`,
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
        ← Voltar para critérios
      </Link>
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
        {isEdit ? "Editar critério" : "Novo critério"}
      </h1>
      <p className="mt-2 text-sm text-slate-500 sm:text-base">
        {isEdit
          ? "Atualize o critério de elegibilidade do estudo."
          : "Cadastre um critério de inclusão ou de exclusão para o estudo."}
      </p>

      <div className="mt-6">
        <CriterionForm
          initialValues={initialValues}
          submitLabel={isEdit ? "Salvar alterações" : "Cadastrar critério"}
          cancelTo={listPath}
          submitting={submitting}
          requestError={requestError}
          onSubmit={handleSubmit}
        />
      </div>
    </main>
  );
}