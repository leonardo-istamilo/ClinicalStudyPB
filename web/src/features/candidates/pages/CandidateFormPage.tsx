import { useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../auth/context/AuthContext";
import { getErrorMessage } from "../../../shared/api/apiErrors";
import { FeedbackMessage } from "../../../shared/components/FeedbackMessage";
import { useCandidates } from "../context/CandidatesContext";
import type { CandidateFormErrors, CandidateFormValues } from "../types";
import {
  normalizeCandidateText,
  validateCandidateForm,
} from "../validation/candidateValidation";

const fieldClass =
  "mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100";

export function CandidateFormPage({ mode }: { mode: "create" | "edit" }) {
  const { candidateId } = useParams();
  const { isDemo } = useAuth();
  const {
    candidates,
    findCandidate,
    registerCandidate,
    updateCandidate,
    studies,
    loadingStudies,
    studiesError,
    studiesTruncated,
  } = useCandidates();
  const navigate = useNavigate();
  const editingCandidate =
    mode === "edit" && candidateId ? findCandidate(candidateId) : undefined;
  const [form, setForm] = useState<CandidateFormValues>(() => ({
    code: editingCandidate?.code ?? "",
    name: editingCandidate?.name ?? "",
    studyId: editingCandidate?.studyId ?? "",
  }));
  const [errors, setErrors] = useState<CandidateFormErrors>({});
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  if (mode === "edit" && !isDemo)
    return (
      <main className="mx-auto max-w-4xl p-8">
        <FeedbackMessage tone="error">
          Edição indisponível: o backend RF08 ainda não disponibiliza PUT de
          candidatos. O cadastro e a consulta reais estão funcionando.
        </FeedbackMessage>
        <Link
          className="mt-4 inline-block font-semibold text-teal-700"
          to="/candidates"
        >
          ← Voltar para candidatos
        </Link>
      </main>
    );
  if (mode === "edit" && !editingCandidate)
    return (
      <main className="mx-auto max-w-4xl p-8">
        <FeedbackMessage tone="error">
          Candidato não encontrado na simulação.
        </FeedbackMessage>
        <Link
          className="mt-4 inline-block font-semibold text-teal-700"
          to="/candidates"
        >
          ← Voltar para candidatos
        </Link>
      </main>
    );

  const options = [...studies];
  if (
    editingCandidate &&
    !options.some((study) => study.id === editingCandidate.studyId)
  ) {
    options.push({
      id: editingCandidate.studyId,
      title: editingCandidate.studyTitle,
      objective: "",
      startDate: "",
      endDate: "",
      participantLimit: 0,
      status: "PLANEJAMENTO",
      responsible: { id: "", name: "" },
    });
  }

  function changeField(field: keyof CandidateFormValues, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setNotice(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setNotice(null);
    const nextErrors = validateCandidateForm(
      form,
      candidates,
      options.map((study) => study.id),
      candidateId,
    );
    setErrors(nextErrors);
    const first = (
      Object.keys(nextErrors) as Array<keyof CandidateFormValues>
    )[0];
    if (first) {
      const target = event.currentTarget.elements.namedItem(first);
      if (target instanceof HTMLElement) target.focus();
      return;
    }
    const study = options.find((item) => item.id === form.studyId);
    if (!study) return;
    setSaving(true);
    try {
      const input = {
        code: form.code.trim().toUpperCase(),
        name: normalizeCandidateText(form.name),
        studyId: study.id,
        studyTitle: study.title,
      };
      if (mode === "edit" && candidateId) updateCandidate(candidateId, input);
      else await registerCandidate(input);
      navigate("/candidates", {
        replace: true,
        state: {
          notice:
            mode === "edit"
              ? "Candidato atualizado somente na simulação DEV."
              : isDemo
                ? "Candidato criado somente na simulação DEV."
                : "Candidato cadastrado e salvo na API RF08.",
        },
      });
    } catch (error) {
      setNotice(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-8 lg:py-10">
      <Link
        className="text-sm font-semibold text-teal-700 hover:underline"
        to="/candidates"
      >
        ← Voltar para candidatos
      </Link>
      <p className="mt-7 text-xs font-bold uppercase tracking-[0.16em] text-teal-700">
        Recrutamento / RF08
      </p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
        {mode === "edit" ? "Editar candidato (DEV)" : "Cadastrar candidato"}
      </h1>
      <p className="mt-2 text-sm text-slate-500">
        Utilize somente identificadores e nomes fictícios. Não informe dados
        pessoais reais.
      </p>
      <div
        role="note"
        className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
      >
        {isDemo
          ? "Simulação DEV: o cadastro não será enviado à API e desaparece ao atualizar a página."
          : "Cadastro real RF08: identificador e nome serão persistidos no PostgreSQL. Edição não é suportada pelo backend atual."}
      </div>
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-lg font-bold text-slate-900">
          Dados fictícios do candidato
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Todos os campos são obrigatórios.
        </p>
        {notice && (
          <div className="mt-4">
            <FeedbackMessage tone="error">{notice}</FeedbackMessage>
          </div>
        )}
        {studiesError && (
          <div className="mt-4">
            <FeedbackMessage tone="error">{studiesError}</FeedbackMessage>
          </div>
        )}
        {studiesTruncated && (
          <p role="status" className="mt-3 text-xs text-amber-800">
            A consulta foi limitada a 1.000 estudos. Se o estudo desejado não
            aparecer, contate a equipe.
          </p>
        )}
        <form
          onSubmit={(e) => void handleSubmit(e)}
          noValidate
          className="mt-6 space-y-5 border-t border-slate-100 pt-6"
        >
          <div>
            <label
              htmlFor="candidate-code"
              className="text-sm font-semibold text-slate-700"
            >
              Identificador fictício *
            </label>
            <input
              id="candidate-code"
              name="code"
              value={form.code}
              onChange={(e) => changeField("code", e.target.value)}
              maxLength={30}
              required
              placeholder="Ex.: CAND-001"
              className={fieldClass}
              aria-invalid={Boolean(errors.code)}
              aria-describedby={
                errors.code ? "candidate-code-error" : undefined
              }
            />
            {errors.code && (
              <p
                id="candidate-code-error"
                role="alert"
                className="mt-1 text-sm text-red-700"
              >
                {errors.code}
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="candidate-name"
              className="text-sm font-semibold text-slate-700"
            >
              Nome fictício *
            </label>
            <input
              id="candidate-name"
              name="name"
              value={form.name}
              onChange={(e) => changeField("name", e.target.value)}
              maxLength={150}
              required
              placeholder="Ex.: Maria Fictícia"
              className={fieldClass}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={
                errors.name ? "candidate-name-error" : undefined
              }
            />
            {errors.name && (
              <p
                id="candidate-name-error"
                role="alert"
                className="mt-1 text-sm text-red-700"
              >
                {errors.name}
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="candidate-study"
              className="text-sm font-semibold text-slate-700"
            >
              Estudo vinculado *
            </label>
            <select
              id="candidate-study"
              name="studyId"
              required
              value={form.studyId}
              disabled={loadingStudies || Boolean(studiesError)}
              onChange={(e) => changeField("studyId", e.target.value)}
              className={fieldClass}
              aria-invalid={Boolean(errors.studyId)}
              aria-describedby={
                errors.studyId ? "candidate-study-error" : undefined
              }
            >
              <option value="">
                {loadingStudies
                  ? "Carregando estudos..."
                  : "Selecione um estudo"}
              </option>
              {options.map((study) => (
                <option key={study.id} value={study.id}>
                  {study.title} — {study.status}
                </option>
              ))}
            </select>
            {errors.studyId && (
              <p
                id="candidate-study-error"
                role="alert"
                className="mt-1 text-sm text-red-700"
              >
                {errors.studyId}
              </p>
            )}
            {!loadingStudies && !studiesError && options.length === 0 && (
              <p role="status" className="mt-2 text-sm text-amber-800">
                Nenhum estudo disponível. Cadastre um estudo antes de criar
                candidatos.
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-6">
            <Link
              to="/candidates"
              className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700"
            >
              Cancelar
            </Link>
            <button
              type="submit"
              disabled={
                saving ||
                loadingStudies ||
                Boolean(studiesError) ||
                options.length === 0
              }
              className="rounded-xl bg-teal-700 px-6 py-3 text-sm font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving
                ? "Salvando..."
                : mode === "edit"
                  ? "Salvar (DEV)"
                  : isDemo
                    ? "Cadastrar (simulação)"
                    : "Cadastrar candidato"}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
