import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useApiErrorHandler } from "../../auth/hooks/useApiErrorHandler";
import { StudyForm } from "../components/StudyForm";
import { useStudies } from "../context/StudiesContext";
import type { ResponsibleOption, Study } from "../types";
import {
  emptyStudyForm,
  studyToFormValues,
  toStudyPayload,
} from "../validation/StudyValidation";
import type { StudyFormValues } from "../validation/StudyValidation";
 
type StudyFormPageProps = { mode: "create" | "edit" };
 
export function StudyFormPage({ mode }: StudyFormPageProps) {
  const { studyId } = useParams();
  const { studies, findStudyById } = useStudies();
  const handleApiError = useApiErrorHandler();
  const existing =
    mode === "edit" ? studies.find((study) => study.id === studyId) : undefined;
  const [fetched, setFetched] = useState<Study | undefined>();
  const [loading, setLoading] = useState(mode === "edit" && !existing);
  const [loadError, setLoadError] = useState<string | null>(null);
 
  useEffect(() => {
    if (mode !== "edit" || !studyId || existing) return;
    let active = true;
    findStudyById(studyId)
      .then((result) => {
        if (active) setFetched(result);
      })
      .catch((err: unknown) => {
        if (active) setLoadError(handleApiError(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [mode, studyId, existing, findStudyById, handleApiError]);
 
  if (mode === "edit" && loading && !existing) {
    return (
      <main role="status" className="p-8">
        Carregando estudo...
      </main>
    );
  }
  const editingStudy = existing ?? fetched;
 
  if (mode === "edit" && !editingStudy) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12 text-center sm:px-8">
        <h1 className="text-2xl font-bold text-slate-900">
          {loadError ? "Não foi possível carregar o estudo" : "Estudo não encontrado"}
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          {loadError ?? "O estudo solicitado não existe ou foi removido."}
        </p>
        <Link
          to="/studies"
          className="mt-6 inline-block rounded-xl border border-teal-700 px-5 py-3 text-sm font-semibold text-teal-700 hover:bg-teal-50"
        >
          Voltar para estudos
        </Link>
      </main>
    );
  }
 
  // Remonta o editor ao trocar de registro, evitando reutilizar campos antigos.
  return (
    <StudyFormEditor
      key={`${mode}:${studyId ?? "new"}`}
      mode={mode}
      editingStudy={editingStudy}
    />
  );
}
 
function StudyFormEditor({
  mode,
  editingStudy,
}: StudyFormPageProps & { editingStudy?: Study }) {
  const isEdit = mode === "edit";
  const navigate = useNavigate();
  const { createStudy, updateStudy, getResponsibleOptions } = useStudies();
  const handleApiError = useApiErrorHandler();
  const [options, setOptions] = useState<ResponsibleOption[]>([]);
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);
 
  useEffect(() => {
    let active = true;
    getResponsibleOptions()
      .then((result) => {
        if (active) setOptions(result);
      })
      .catch((err: unknown) => {
        if (active) setRequestError(handleApiError(err));
      })
      .finally(() => {
        if (active) setOptionsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [getResponsibleOptions, handleApiError]);
 
  // Garante que o responsável atual apareça no select mesmo que não esteja na lista.
  const responsibleOptions =
    editingStudy && !options.some((o) => o.id === editingStudy.responsible.id)
      ? [editingStudy.responsible, ...options]
      : options;
 
  async function handleSubmit(values: StudyFormValues) {
    setSubmitting(true);
    setRequestError(null);
    try {
      const payload = toStudyPayload(values);
      if (isEdit && editingStudy) {
        await updateStudy(editingStudy.id, payload);
      } else if (!isEdit) {
        await createStudy(payload);
      }
      navigate("/studies", {
        replace: true,
        state: {
          notice: isEdit
            ? "Estudo atualizado com sucesso."
            : "Estudo cadastrado com sucesso.",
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
      <Link to="/studies" className="text-sm font-medium text-teal-700 hover:underline">
        ← Voltar para estudos
      </Link>
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
        {isEdit ? "Editar estudo" : "Novo estudo"}
      </h1>
      <p className="mt-2 text-sm text-slate-500 sm:text-base">
        {isEdit
          ? "Atualize os dados básicos do protocolo de pesquisa."
          : "Informe os dados básicos para cadastrar o protocolo de pesquisa."}
      </p>
 
      <div className="mt-6">
        <StudyForm
          initialValues={editingStudy ? studyToFormValues(editingStudy) : emptyStudyForm}
          submitLabel={isEdit ? "Salvar alterações" : "Cadastrar estudo"}
          cancelTo="/studies"
          responsibleOptions={responsibleOptions}
          optionsLoading={optionsLoading}
          submitting={submitting}
          requestError={requestError}
          onSubmit={handleSubmit}
        />
      </div>
    </main>
  );
}