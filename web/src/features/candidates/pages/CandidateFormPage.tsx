import { useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FeedbackMessage } from "../../../shared/components/FeedbackMessage";
import { useCandidates } from "../context/CandidatesContext";
import { useCandidateStudyOptions } from "../hooks/useCandidateStudyOptions";
import type {
  Candidate,
  CandidateFormErrors,
  CandidateFormValues,
  CandidateInput,
} from "../types";
import type { Study } from "../../studies/types";
import {
  normalizeCandidateText,
  validateCandidateForm,
} from "../validation/candidateValidation";

type CandidateFormPageProps = { mode: "create" | "edit" };
const fieldClass =
  "mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100";

export function CandidateFormPage({ mode }: CandidateFormPageProps) {
  const { candidateId } = useParams();
  const {
    candidates,
    findCandidate,
    createCandidate,
    updateCandidate,
    getConsent,
  } = useCandidates();
  const editingCandidate =
    mode === "edit" && candidateId ? findCandidate(candidateId) : undefined;
  const { studies, loading, error, truncated } = useCandidateStudyOptions();
  const navigate = useNavigate();

  if (mode === "edit" && !editingCandidate) {
    return (
      <main className="mx-auto max-w-4xl p-8">
        <FeedbackMessage tone="error">
          Candidato não encontrado nesta sessão.
        </FeedbackMessage>
        <Link
          className="mt-6 inline-block font-semibold text-teal-700"
          to="/candidates"
        >
          ← Voltar para candidatos
        </Link>
      </main>
    );
  }

  return (
    <CandidateFormEditor
      key={`${mode}:${candidateId ?? "new"}`}
      mode={mode}
      candidateId={candidateId}
      editingCandidate={editingCandidate}
      hasSimulatedConsent={Boolean(candidateId && getConsent(candidateId))}
      candidates={candidates}
      createCandidate={createCandidate}
      updateCandidate={updateCandidate}
      studies={studies}
      loading={loading}
      error={error}
      truncated={truncated}
      navigate={navigate}
    />
  );
}

type EditorProps = {
  mode: "create" | "edit";
  candidateId?: string;
  editingCandidate?: Candidate;
  hasSimulatedConsent: boolean;
  candidates: Candidate[];
  createCandidate: (input: CandidateInput) => Candidate;
  updateCandidate: (id: string, input: CandidateInput) => void;
  studies: Study[];
  loading: boolean;
  error: string | null;
  truncated: boolean;
  navigate: ReturnType<typeof useNavigate>;
};

function CandidateFormEditor({
  mode,
  candidateId,
  editingCandidate,
  hasSimulatedConsent,
  candidates,
  createCandidate,
  updateCandidate,
  studies,
  loading,
  error,
  truncated,
  navigate,
}: EditorProps) {
  const isEdit = mode === "edit";
  const [form, setForm] = useState<CandidateFormValues>(() => ({
    name: editingCandidate?.name ?? "",
    email: editingCandidate?.email ?? "",
    phone: editingCandidate?.phone ?? "",
    studyId: editingCandidate?.studyId ?? "",
  }));
  const [errors, setErrors] = useState<CandidateFormErrors>({});
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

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

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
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
        name: normalizeCandidateText(form.name),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.replace(/\D/g, ""),
        studyId: study.id,
        studyTitle: study.title,
      };
      if (isEdit && candidateId) updateCandidate(candidateId, input);
      else createCandidate(input);
      navigate("/candidates", {
        replace: true,
        state: {
          notice: isEdit
            ? "Candidato atualizado na simulação."
            : "Candidato cadastrado na simulação. Nenhum dado foi enviado à API.",
        },
      });
    } catch {
      setNotice("Não foi possível salvar o candidato nesta sessão.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-8 lg:py-10">
      <Link
        to="/candidates"
        className="text-sm font-semibold text-teal-700 hover:underline"
      >
        ← Voltar para candidatos
      </Link>
      <p className="mt-7 text-xs font-bold uppercase tracking-[0.16em] text-teal-700">
        Recrutamento / RF08
      </p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
        {isEdit ? "Editar candidato" : "Cadastrar candidato"}
      </h1>
      <p className="mt-2 text-sm text-slate-500">
        Informe os dados fictícios e vincule o candidato a um estudo existente.
      </p>

      <div
        role="note"
        className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
      >
        Protótipo da Task #3613: salvar neste formulário não grava dados no
        banco. Integração prevista na Task #3614.
      </div>
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-lg font-bold text-slate-900">Dados do candidato</h2>
        <p className="mt-1 text-sm text-slate-500">
          Os campos com * são obrigatórios. Campos provisórios sujeitos ao
          contrato do backend.
        </p>
        {notice && (
          <div className="mt-4">
            <FeedbackMessage tone="error">{notice}</FeedbackMessage>
          </div>
        )}
        {error && (
          <div className="mt-4">
            <FeedbackMessage tone="error">{error}</FeedbackMessage>
          </div>
        )}
        {truncated && (
          <p role="status" className="mt-3 text-xs text-amber-800">
            A lista de estudos foi limitada a 1.000 registros; consulte a equipe
            se precisar de outros.
          </p>
        )}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-6 space-y-5 border-t border-slate-100 pt-6"
        >
          <div>
            <label
              htmlFor="candidate-name"
              className="text-sm font-semibold text-slate-700"
            >
              Nome completo *
            </label>
            <input
              id="candidate-name"
              name="name"
              value={form.name}
              onChange={(event) => changeField("name", event.target.value)}
              maxLength={120}
              required
              placeholder="Ex.: Maria Candidata Teste"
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
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="candidate-email"
                className="text-sm font-semibold text-slate-700"
              >
                E-mail *
              </label>
              <input
                id="candidate-email"
                name="email"
                type="email"
                value={form.email}
                onChange={(event) => changeField("email", event.target.value)}
                maxLength={180}
                required
                placeholder="candidato@exemplo.com"
                className={fieldClass}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email ? "candidate-email-error" : undefined
                }
              />
              {errors.email && (
                <p
                  id="candidate-email-error"
                  role="alert"
                  className="mt-1 text-sm text-red-700"
                >
                  {errors.email}
                </p>
              )}
            </div>
            <div>
              <label
                htmlFor="candidate-phone"
                className="text-sm font-semibold text-slate-700"
              >
                Telefone com DDD (opcional)
              </label>
              <input
                id="candidate-phone"
                name="phone"
                type="tel"
                value={form.phone}
                onChange={(event) => changeField("phone", event.target.value)}
                maxLength={20}
                placeholder="(83) 99999-9999"
                className={fieldClass}
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={
                  errors.phone ? "candidate-phone-error" : undefined
                }
              />
              {errors.phone && (
                <p
                  id="candidate-phone-error"
                  role="alert"
                  className="mt-1 text-sm text-red-700"
                >
                  {errors.phone}
                </p>
              )}
            </div>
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
              disabled={loading || Boolean(error)}
              onChange={(event) => changeField("studyId", event.target.value)}
              className={fieldClass}
              aria-invalid={Boolean(errors.studyId)}
              aria-describedby={
                errors.studyId ? "candidate-study-error" : undefined
              }
            >
              <option value="">
                {loading ? "Carregando estudos..." : "Selecione um estudo"}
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
            {!loading && !error && options.length === 0 && (
              <p role="status" className="mt-2 text-sm text-amber-800">
                Nenhum estudo disponível. Cadastre um estudo antes de criar
                candidatos.
              </p>
            )}
            <p className="mt-2 text-xs text-slate-500">
              RF08: vínculo com um estudo. Elegibilidade e inclusão serão
              implementadas em outras Tasks.
            </p>
            {isEdit &&
              hasSimulatedConsent &&
              form.studyId !== editingCandidate?.studyId && (
                <p
                  role="note"
                  className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"
                >
                  Ao salvar a mudança de estudo, o registro de consentimento
                  SIMULADO deste candidato será apagado nesta sessão.
                </p>
              )}
          </div>
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-6">
            <Link
              to="/candidates"
              className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </Link>
            <button
              type="submit"
              disabled={
                saving || loading || Boolean(error) || options.length === 0
              }
              className="rounded-xl bg-teal-700 px-6 py-3 text-sm font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving
                ? "Salvando..."
                : isEdit
                  ? "Salvar alterações (simulação)"
                  : "Cadastrar candidato (simulação)"}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
