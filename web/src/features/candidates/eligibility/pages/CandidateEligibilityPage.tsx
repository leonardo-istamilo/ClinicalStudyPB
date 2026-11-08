import { useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { canAccessRole, routePermissions } from "../../../auth/access";
import { useAuth } from "../../../auth/context/AuthContext";
import { FeedbackMessage } from "../../../../shared/components/FeedbackMessage";
import { useCandidates } from "../../context/CandidatesContext";
import { useStudyCriteria } from "../hooks/useStudyCriteria";
import {
  criteriaSignature,
  validateEligibilityAnswers,
} from "../eligibilityValidation";
import type { LocalEligibilityEvaluation, StudyCriterion } from "../types";
import { RealEligibilityEditor } from "./RealEligibilityEditor";

const inputClass = "accent-teal-700 size-4";

export function CandidateEligibilityPage() {
  const { candidateId } = useParams();
  const { findCandidate, getEvaluation, saveEvaluation, loadingCandidates } =
    useCandidates();
  const { user, isDemo, token } = useAuth();
  const candidate = candidateId ? findCandidate(candidateId) : undefined;
  const { criteria, error, loading, reload } = useStudyCriteria(
    candidate?.studyId ?? "",
  );
  const canWrite = canAccessRole(user?.role, routePermissions.eligibilityWrite);
  const previous = candidateId ? getEvaluation(candidateId) : undefined;
  const signature = criteriaSignature(criteria);
  const currentPrevious =
    previous && previous.criteriaSignature === signature ? previous : undefined;

  if (!candidate && loadingCandidates && !isDemo) {
    return (
      <main className="mx-auto max-w-4xl p-8">
        <p role="status">Carregando candidato do backend...</p>
      </main>
    );
  }
  if (!candidate) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-8">
        <FeedbackMessage tone="error">
          Candidato não encontrado. Confira o ID e se o estudo ainda está
          disponível.
        </FeedbackMessage>
        <Link
          to="/candidates"
          className="mt-5 inline-block font-semibold text-teal-700"
        >
          ← Voltar para candidatos
        </Link>
      </main>
    );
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
        Recrutamento / RF09 · Tasks #3621 e #3622
      </p>
      <h1 className="mt-3 text-3xl font-bold text-slate-900">
        Avaliar critérios de elegibilidade
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Candidato: <strong>{candidate.name}</strong> · Estudo:{" "}
        <strong>{candidate.studyTitle}</strong>
      </p>
      <div
        role="note"
        className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
      >
        {isDemo ? (
          <>
            <strong>Modo DEV:</strong> os critérios são exemplos fictícios.
            Persistência e decisão oficial não estão disponíveis na simulação;
            nenhuma avaliação é enviada à API.
          </>
        ) : (
          <>
            <strong>Integração RF09:</strong> critérios da API RF05 e avaliações
            oficiais da API RF09. Consulte o histórico para verificar resultados
            persistidos. Consentimento RF10 e inclusão RF11 também usam APIs
            reais; a prévia de inclusão fica disponível apenas em DEV.
          </>
        )}
      </div>
      {loading ? (
        <p role="status" className="mt-6 text-sm text-slate-600">
          Carregando critérios do estudo...
        </p>
      ) : null}
      {error && (
        <div className="mt-5 space-y-3">
          <FeedbackMessage tone="error">{error}</FeedbackMessage>
          <button
            onClick={reload}
            type="button"
            className="rounded-lg border border-teal-700 px-4 py-2 text-sm font-semibold text-teal-800"
          >
            Tentar novamente
          </button>
        </div>
      )}
      {!loading && !error && criteria.length === 0 && (
        <div
          className="mt-6 rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-700"
          role="status"
        >
          Este estudo não possui critérios cadastrados. Um PESQUISADOR deve
          cadastrar os critérios RF05 antes de avaliar candidatos.
        </div>
      )}
      {!loading &&
        (!isDemo || (!error && criteria.length > 0)) &&
        (isDemo ? (
          <EligibilityEditor
            key={`${candidate.id}:${signature}`}
            criteria={criteria}
            canWrite={canWrite}
            previous={currentPrevious}
            outdated={Boolean(previous && !currentPrevious)}
            onSave={(answers) =>
              saveEvaluation(candidate.id, criteria, answers)
            }
          />
        ) : token ? (
          <RealEligibilityEditor
            key={`${candidate.id}:${signature}`}
            candidateId={candidate.id}
            studyId={candidate.studyId}
            criteria={criteria}
            token={token}
            canWrite={canWrite}
          />
        ) : (
          <FeedbackMessage tone="error">
            Sessão expirada. Faça login novamente.
          </FeedbackMessage>
        ))}
    </main>
  );
}

type EditorProps = {
  criteria: StudyCriterion[];
  canWrite: boolean;
  previous?: LocalEligibilityEvaluation;
  outdated: boolean;
  onSave: (answers: Record<string, string>) => void;
};

export function EligibilityEditor({
  criteria,
  canWrite,
  previous,
  outdated,
  onSave,
}: EditorProps) {
  const [answers, setAnswers] = useState<Record<string, string>>(
    previous?.answers ?? {},
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(Boolean(previous));
  const [notice, setNotice] = useState("");
  const [saveError, setSaveError] = useState("");
  const inclusions = criteria
    .filter((criterion) => criterion.type === "INCLUSAO")
    .sort((a, b) => a.order - b.order);
  const exclusions = criteria
    .filter((criterion) => criterion.type === "EXCLUSAO")
    .sort((a, b) => a.order - b.order);
  const answered = criteria.filter(
    (criterion) =>
      answers[criterion.id] === "SIM" || answers[criterion.id] === "NAO",
  ).length;

  function changeAnswer(id: string, answer: string) {
    setAnswers((current) => ({ ...current, [id]: answer }));
    setErrors((current) => {
      const next = { ...current };
      delete next[id];
      return next;
    });
    setSaved(false);
    setNotice("");
    setSaveError("");
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canWrite) return;
    setSaveError("");
    const nextErrors = validateEligibilityAnswers(criteria, answers);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    try {
      onSave(answers);
      setSaved(true);
      setNotice(
        "Avaliação registrada SOMENTE nesta sessão. Nenhum dado foi enviado à API.",
      );
    } catch (cause) {
      setSaveError(
        cause instanceof Error
          ? cause.message
          : "Não foi possível registrar a avaliação local.",
      );
    }
  }

  function section(
    label: string,
    items: StudyCriterion[],
    isExclusion: boolean,
  ) {
    if (!items.length) return null;
    return (
      <section className="space-y-4" aria-label={label}>
        <h2 className="text-lg font-bold text-slate-900">{label}</h2>
        <p className="text-xs text-slate-500">
          {isExclusion
            ? "Responda se cada fator de exclusão está presente no candidato."
            : "Responda se o candidato atende a cada critério de inclusão."}
        </p>
        {items.map((criterion) => (
          <fieldset
            key={criterion.id}
            className="rounded-xl border border-slate-200 p-4 sm:p-5"
          >
            <legend className="px-1 text-sm font-semibold text-slate-900">
              {criterion.order}. {criterion.description}
            </legend>
            <div className="mt-3 flex flex-wrap gap-5">
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  className={inputClass}
                  type="radio"
                  name={`criterion-${criterion.id}`}
                  value="SIM"
                  checked={answers[criterion.id] === "SIM"}
                  onChange={() => changeAnswer(criterion.id, "SIM")}
                  disabled={!canWrite}
                />
                {isExclusion ? "Presente" : "Atende"}
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  className={inputClass}
                  type="radio"
                  name={`criterion-${criterion.id}`}
                  value="NAO"
                  checked={answers[criterion.id] === "NAO"}
                  onChange={() => changeAnswer(criterion.id, "NAO")}
                  disabled={!canWrite}
                />
                {isExclusion ? "Ausente" : "Não atende"}
              </label>
            </div>
            {errors[criterion.id] && (
              <p role="alert" className="mt-2 text-sm text-red-700">
                {errors[criterion.id]}
              </p>
            )}
          </fieldset>
        ))}
      </section>
    );
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      className="mt-6 space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-slate-700">
          Respostas: {answered} de {criteria.length}
        </p>
        {saved && (
          <span
            role="status"
            className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800"
          >
            Registrado na simulação
          </span>
        )}
      </div>
      {outdated && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
          Os critérios deste estudo mudaram desde a última avaliação local.
          Revise e registre novamente.
        </p>
      )}
      {!canWrite && (
        <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
          Somente COORDENADOR pode registrar a avaliação nesta interface
          provisória. O perfil PESQUISADOR possui visualização dos critérios.
        </p>
      )}
      {section("Critérios de inclusão", inclusions, false)}
      {section("Critérios de exclusão", exclusions, true)}
      {errors.form && (
        <p role="alert" className="text-sm text-red-700">
          {errors.form}
        </p>
      )}
      {notice && (
        <p
          role="status"
          className="rounded-lg bg-teal-50 p-3 text-sm text-teal-900"
        >
          {notice}
        </p>
      )}
      {saveError && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-800"
        >
          {saveError}
        </p>
      )}
      {canWrite && (
        <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">
          <Link
            to="/candidates"
            className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700"
          >
            Voltar
          </Link>
          <button
            type="submit"
            className="rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800"
          >
            Registrar avaliação (simulação)
          </button>
        </div>
      )}
    </form>
  );
}
