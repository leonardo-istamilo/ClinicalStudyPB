import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useApiErrorHandler } from "../../../auth/hooks/useApiErrorHandler";
import { ActivityForm } from "../components/ActivityForm";
import { useVisits } from "../context/VisitsContext";
import type { PlannedVisit, VisitActivity } from "../types";
import {
  activityToFormValues,
  emptyActivityForm,
  toActivityPayload,
} from "../validation/activityValidation";
import type { ActivityFormValues } from "../validation/activityValidation";

type ActivityFormPageProps = { mode: "create" | "edit" };

export function ActivityFormPage({ mode }: ActivityFormPageProps) {
  const { studyId = "", visitId, activityId } = useParams();
  const { getVisits } = useVisits();
  const listPath = `/studies/${studyId}/visits`;
  const visit = getVisits(studyId).find((item) => item.id === visitId);
  const editingActivity =
    mode === "edit" ? visit?.activities.find((item) => item.id === activityId) : undefined;

  if (!visit || (mode === "edit" && !editingActivity)) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12 text-center sm:px-8">
        <h1 className="text-2xl font-bold text-slate-900">
          {visit ? "Atividade não encontrada" : "Visita não encontrada"}
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          O item solicitado não existe ou foi removido.
        </p>
        <Link
          to={listPath}
          className="mt-6 inline-block rounded-xl border border-teal-700 px-5 py-3 text-sm font-semibold text-teal-700 hover:bg-teal-50"
        >
          Voltar para visitas
        </Link>
      </main>
    );
  }

  return (
    <ActivityFormEditor
      key={`${mode}:${visit.id}:${activityId ?? "new"}`}
      mode={mode}
      studyId={studyId}
      visit={visit}
      editingActivity={editingActivity}
    />
  );
}

function ActivityFormEditor({
  mode,
  studyId,
  visit,
  editingActivity,
}: ActivityFormPageProps & {
  studyId: string;
  visit: PlannedVisit;
  editingActivity?: VisitActivity;
}) {
  const isEdit = mode === "edit";
  const navigate = useNavigate();
  const { createActivity, updateActivity } = useVisits();
  const handleApiError = useApiErrorHandler();
  const [submitting, setSubmitting] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);
  const listPath = `/studies/${studyId}/visits`;

  async function handleSubmit(values: ActivityFormValues) {
    setSubmitting(true);
    setRequestError(null);
    try {
      const payload = toActivityPayload(values);
      if (isEdit && editingActivity) {
        await updateActivity(studyId, visit.id, editingActivity.id, payload);
      } else if (!isEdit) {
        await createActivity(studyId, visit.id, payload);
      }
      navigate(listPath, {
        replace: true,
        state: {
          notice: isEdit
            ? "Atividade atualizada nesta demonstração (somente em memória)."
            : "Atividade cadastrada nesta demonstração (somente em memória).",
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
        {isEdit ? "Editar atividade" : "Nova atividade"}
      </h1>
      <p className="mt-2 break-words text-sm text-slate-500 sm:text-base">
        Visita: <strong className="text-slate-700">{visit.name}</strong>
      </p>

      <div className="mt-6">
        <ActivityForm
          initialValues={
            editingActivity ? activityToFormValues(editingActivity) : emptyActivityForm
          }
          submitLabel={isEdit ? "Salvar alterações" : "Cadastrar atividade"}
          cancelTo={listPath}
          submitting={submitting}
          requestError={requestError}
          onSubmit={handleSubmit}
        />
      </div>
    </main>
  );
}