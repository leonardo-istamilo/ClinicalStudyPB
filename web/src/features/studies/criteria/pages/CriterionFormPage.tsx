import { useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useApiErrorHandler } from "../../../auth/hooks/useApiErrorHandler";
import { CriterionForm } from "../components/CriterionForm";
import { useCriteria } from "../context/CriteriaContext";
import type { Criterion, CriterionType } from "../types";
import {
  criterionToFormValues,
  emptyCriterionForm,
  nextOrder,
  toCriterionPayload,
} from "../validation/CriterionValidation";
import type { CriterionFormValues } from "../validation/CriterionValidation";

type CriterionFormPageProps = { mode: "create" | "edit" };

function parseType(value: string | null): CriterionType | "" {
  return value === "INCLUSAO" || value === "EXCLUSAO" ? value : "";
}

export function CriterionFormPage({ mode }: CriterionFormPageProps) {
  const { studyId = "", criterionId } = useParams();
  const { getCriteria } = useCriteria();
  const criteria = getCriteria(studyId);
  const editingCriterion =
    mode === "edit" ? criteria.find((criterion) => criterion.id === criterionId) : undefined;
  const listPath = `/studies/${studyId}/criteria`;

  if (mode === "edit" && !editingCriterion) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12 text-center sm:px-8">
        <h1 className="text-2xl font-bold text-slate-900">Critério não encontrado</h1>
        <p className="mt-2 text-sm text-slate-500">
          O critério solicitado não existe ou foi removido.
        </p>
        <Link
          to={listPath}
          className="mt-6 inline-block rounded-xl border border-teal-700 px-5 py-3 text-sm font-semibold text-teal-700 hover:bg-teal-50"
        >
          Voltar para critérios
        </Link>
      </main>
    );
  }

  // Remonta o editor ao trocar de registro, evitando reutilizar campos antigos.
  return (
    <CriterionFormEditor
      key={`${mode}:${studyId}:${criterionId ?? "new"}`}
      mode={mode}
      studyId={studyId}
      criteria={criteria}
      editingCriterion={editingCriterion}
    />
  );
}

function CriterionFormEditor({
  mode,
  studyId,
  criteria,
  editingCriterion,
}: CriterionFormPageProps & {
  studyId: string;
  criteria: Criterion[];
  editingCriterion?: Criterion;
}) {
  const isEdit = mode === "edit";
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { createCriterion, updateCriterion } = useCriteria();
  const handleApiError = useApiErrorHandler();
  const [submitting, setSubmitting] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);
  const listPath = `/studies/${studyId}/criteria`;

  const presetType = parseType(searchParams.get("type"));
  const initialValues: CriterionFormValues = editingCriterion
    ? criterionToFormValues(editingCriterion)
    : emptyCriterionForm(presetType, presetType ? nextOrder(criteria, presetType) : 1);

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
      navigate(listPath, {
        replace: true,
        state: {
          notice: isEdit
            ? "Critério atualizado nesta demonstração (somente em memória)."
            : "Critério cadastrado nesta demonstração (somente em memória).",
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