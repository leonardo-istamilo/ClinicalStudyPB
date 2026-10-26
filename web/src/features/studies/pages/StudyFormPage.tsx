import { Link, useNavigate, useParams } from "react-router-dom";
import { StudyForm } from "../components/StudyForm";
import { useStudies } from "../context/StudiesContext";
import {
  emptyStudyForm,
  studyToFormValues,
  toStudyPayload,
} from "../validation/StudyValidation";
import type { StudyFormValues } from "../validation/StudyValidation";
 
type StudyFormPageProps = { mode: "create" | "edit" };
 
function StudyFormScreen({
  mode,
  studyId,
}: {
  mode: "create" | "edit";
  studyId?: string;
}) {
  const navigate = useNavigate();
  const { studies, createStudy, updateStudy } = useStudies();
 
  const isEdit = mode === "edit";
  const study = isEdit
    ? studies.find((item) => item.id === Number(studyId))
    : undefined;
 
  if (isEdit && !study) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12 text-center sm:px-8">
        <h1 className="text-2xl font-bold text-slate-900">
          Estudo não encontrado
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          O estudo solicitado não existe ou foi removido.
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
 
  function handleSubmit(values: StudyFormValues) {
    const payload = toStudyPayload(values);
    if (study) {
      // Edição: o status não é alterado aqui (gerenciamento de estados é o RF07).
      updateStudy(study.id, { ...payload, status: study.status });
    } else {
      // Novo estudo começa em planejamento.
      createStudy({ ...payload, status: "PLANEJAMENTO" });
    }
    navigate("/studies", {
      replace: true,
      state: {
        notice: isEdit
          ? "Estudo atualizado nesta demonstração (somente em memória)."
          : "Estudo cadastrado nesta demonstração (somente em memória).",
      },
    });
  }
 
  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-8 lg:py-10">
      <Link
        to="/studies"
        className="text-sm font-medium text-teal-700 hover:underline"
      >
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
          initialValues={study ? studyToFormValues(study) : emptyStudyForm}
          submitLabel={isEdit ? "Salvar alterações" : "Cadastrar estudo"}
          cancelTo="/studies"
          onSubmit={handleSubmit}
        />
      </div>
    </main>
  );
}
 
export function StudyFormPage({ mode }: StudyFormPageProps) {
  const { studyId } = useParams();
  // A key reinicia o formulário ao alternar entre "novo" e "editar".
  return <StudyFormScreen key={studyId ?? "new"} mode={mode} studyId={studyId} />;
}