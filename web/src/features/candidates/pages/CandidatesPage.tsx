import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { canAccessRole, routePermissions } from "../../auth/access";
import { useAuth } from "../../auth/context/AuthContext";
import { FeedbackMessage } from "../../../shared/components/FeedbackMessage";
import { useCandidates } from "../context/CandidatesContext";
import { CandidateConsentDialog } from "../components/CandidateConsentDialog";
import { CandidateInclusionDialog } from "../components/CandidateInclusionDialog";

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function CandidatesPage() {
  const {
    candidates,
    getConsent,
    recordConsent,
    simulatedConsentCount,
    getEvaluation,
    getInclusionPreview,
    prepareInclusionPreview,
  } = useCandidates();
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [studyFilter, setStudyFilter] = useState("");
  const [consentCandidateId, setConsentCandidateId] = useState<string | null>(
    null,
  );
  const [consentNotice, setConsentNotice] = useState<string | null>(null);
  const [inclusionCandidateId, setInclusionCandidateId] = useState<
    string | null
  >(null);
  const [inclusionNotice, setInclusionNotice] = useState<string | null>(null);
  const canWrite = canAccessRole(user?.role, routePermissions.candidatesWrite);
  const canPrepareInclusion = canAccessRole(
    user?.role,
    routePermissions.inclusionPreviewWrite,
  );
  const canEvaluate = canAccessRole(
    user?.role,
    routePermissions.eligibilityRead,
  );
  const noticeValue = (location.state as { notice?: unknown } | null)?.notice;
  const notice = typeof noticeValue === "string" ? noticeValue : null;

  const studies = useMemo(
    () => [
      ...new Map(
        candidates.map((candidate) => [
          candidate.studyId,
          { id: candidate.studyId, title: candidate.studyTitle },
        ]),
      ).values(),
    ],
    [candidates],
  );

  const consentCandidate = candidates.find(
    (candidate) => candidate.id === consentCandidateId,
  );

  const inclusionCandidate = candidates.find(
    (candidate) => candidate.id === inclusionCandidateId,
  );

  const visible = candidates.filter((candidate) => {
    const matchesText = normalize(
      `${candidate.name} ${candidate.email} ${candidate.phone}`,
    ).includes(normalize(search));
    return matchesText && (!studyFilter || candidate.studyId === studyFilter);
  });

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8 lg:py-10">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-700">
        Recrutamento / RF08
      </p>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Candidatos
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Consulte os candidatos vinculados a estudos clínicos.
          </p>
        </div>
        {canWrite && (
          <Link
            to="/candidates/new"
            className="rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800"
          >
            + Novo candidato
          </Link>
        )}
      </div>
      <div className="mt-6 space-y-3">
        <div
          role="note"
          className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          <strong>
            Protótipos RF08/RF09/RF10/RF11 (Tasks #3613, #3621, #3629 e #3638).
          </strong>{" "}
          Candidatos, avaliações, consentimentos e prévias de solicitação
          existem somente em memória e desaparecem ao atualizar ou sair da
          sessão. Utilize apenas dados fictícios; nenhuma inclusão real é feita.
          A persistência pertence às Tasks #3614, #3622, #3630 e #3639.
        </div>
        {inclusionNotice && (
          <FeedbackMessage
            tone="success"
            onDismiss={() => setInclusionNotice(null)}
          >
            {inclusionNotice}
          </FeedbackMessage>
        )}
        {consentNotice && (
          <FeedbackMessage
            tone="success"
            onDismiss={() => setConsentNotice(null)}
          >
            {consentNotice}
          </FeedbackMessage>
        )}
        {notice && (
          <FeedbackMessage
            tone="success"
            onDismiss={() =>
              navigate(location.pathname, { replace: true, state: null })
            }
          >
            {notice}
          </FeedbackMessage>
        )}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Candidatos nesta sessão</p>
          <strong className="mt-1 block text-3xl text-slate-900">
            {candidates.length}
          </strong>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Estudos com candidatos</p>
          <strong className="mt-1 block text-3xl text-slate-900">
            {studies.length}
          </strong>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">
            Consentimentos simulados nesta sessão
          </p>
          <strong className="mt-1 block text-3xl text-slate-900">
            {simulatedConsentCount}
          </strong>
        </div>
      </div>

      <section
        className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
        aria-label="Listagem de candidatos"
      >
        <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Candidatos cadastrados
            </h2>
            <p className="text-xs text-slate-500">
              Busca e filtros locais da sessão atual.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div>
              <label
                htmlFor="candidate-search"
                className="mb-1 block text-xs font-semibold text-slate-600"
              >
                Buscar candidato
              </label>
              <input
                id="candidate-search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Nome, e-mail ou telefone"
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-teal-700 sm:w-60"
              />
            </div>
            <div>
              <label
                htmlFor="candidate-study-filter"
                className="mb-1 block text-xs font-semibold text-slate-600"
              >
                Estudo
              </label>
              <select
                id="candidate-study-filter"
                value={studyFilter}
                onChange={(event) => setStudyFilter(event.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-teal-700 sm:w-56"
              >
                <option value="">Todos os estudos</option>
                {studies.map((study) => (
                  <option key={study.id} value={study.id}>
                    {study.title}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
        {visible.length === 0 ? (
          <div className="border-t border-slate-100 px-6 py-14 text-center">
            <p className="font-semibold text-slate-700">
              {candidates.length === 0
                ? "Nenhum candidato nesta sessão."
                : "Nenhum candidato corresponde aos filtros."}
            </p>
            <p className="mt-2 text-sm text-slate-500">
              {candidates.length === 0
                ? "Cadastre um candidato fictício para iniciar os testes."
                : "Altere a busca ou o filtro de estudo."}
            </p>
            {canWrite && candidates.length === 0 && (
              <Link
                className="mt-4 inline-block font-semibold text-teal-700 hover:underline"
                to="/candidates/new"
              >
                Cadastrar candidato
              </Link>
            )}
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">
                  Candidatos provisórios cadastrados na sessão
                </caption>
                <thead className="border-y border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th scope="col" className="px-6 py-4">
                      Nome
                    </th>
                    <th scope="col" className="px-6 py-4">
                      Contato
                    </th>
                    <th scope="col" className="px-6 py-4">
                      Estudo vinculado
                    </th>
                    <th scope="col" className="px-6 py-4">
                      Consentimento (simulação)
                    </th>
                    <th scope="col" className="px-6 py-4">
                      Elegibilidade (simulação)
                    </th>
                    <th scope="col" className="px-6 py-4">
                      Inclusão (prévia)
                    </th>
                    <th scope="col" className="px-6 py-4">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visible.map((candidate) => (
                    <tr key={candidate.id}>
                      <td className="px-6 py-4 font-semibold text-slate-800">
                        {candidate.name}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {candidate.email}
                        <span className="block text-xs">
                          {candidate.phone || "Sem telefone"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {candidate.studyTitle}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${getConsent(candidate.id) ? "bg-teal-50 text-teal-800" : "bg-slate-100 text-slate-600"}`}
                        >
                          {getConsent(candidate.id)
                            ? "Registrado (simulado)"
                            : "Não registrado"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-600">
                        {getEvaluation(candidate.id)
                          ? "Avaliada localmente"
                          : "Não avaliada"}
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-600">
                        {getInclusionPreview(candidate.id)
                          ? "Prévia registrada (local)"
                          : "Não solicitada"}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap items-center gap-3">
                          {canPrepareInclusion && (
                            <button
                              type="button"
                              onClick={() =>
                                setInclusionCandidateId(candidate.id)
                              }
                              className="font-semibold text-teal-700 hover:underline"
                            >
                              {getInclusionPreview(candidate.id)
                                ? "Ver prévia de inclusão"
                                : "Solicitar inclusão"}
                            </button>
                          )}
                          {canEvaluate && (
                            <Link
                              className="font-semibold text-teal-700 hover:underline"
                              to={`/candidates/${candidate.id}/eligibility`}
                            >
                              Avaliar critérios
                            </Link>
                          )}
                          {canWrite && (
                            <Link
                              className="font-semibold text-teal-700 hover:underline"
                              to={`/candidates/${candidate.id}/edit`}
                            >
                              Editar
                            </Link>
                          )}
                          {canWrite || getConsent(candidate.id) ? (
                            <button
                              type="button"
                              onClick={() =>
                                setConsentCandidateId(candidate.id)
                              }
                              className="font-semibold text-teal-700 hover:underline"
                            >
                              {getConsent(candidate.id)
                                ? "Ver registro"
                                : "Registrar consentimento"}
                            </button>
                          ) : (
                            <span className="text-slate-400">
                              Somente leitura
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="divide-y divide-slate-100 md:hidden">
              {visible.map((candidate) => (
                <article key={candidate.id} className="space-y-2 p-5 text-sm">
                  <h3 className="font-semibold text-slate-900">
                    {candidate.name}
                  </h3>
                  <p className="text-slate-600">
                    {candidate.email} · {candidate.phone || "Sem telefone"}
                  </p>
                  <p className="text-slate-500">
                    Estudo: {candidate.studyTitle}
                  </p>
                  <p className="text-slate-600">
                    Elegibilidade:{" "}
                    {getEvaluation(candidate.id)
                      ? "Avaliada localmente"
                      : "Não avaliada"}
                  </p>
                  <p className="text-slate-600">
                    Consentimento:{" "}
                    {getConsent(candidate.id)
                      ? "Registrado (simulado)"
                      : "Não registrado"}
                  </p>
                  <p className="text-slate-600">
                    Inclusão:{" "}
                    {getInclusionPreview(candidate.id)
                      ? "Prévia registrada (local)"
                      : "Não solicitada"}
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {canPrepareInclusion && (
                      <button
                        type="button"
                        onClick={() => setInclusionCandidateId(candidate.id)}
                        className="font-semibold text-teal-700"
                      >
                        {getInclusionPreview(candidate.id)
                          ? "Ver prévia de inclusão"
                          : "Solicitar inclusão"}
                      </button>
                    )}
                    {canEvaluate && (
                      <Link
                        className="font-semibold text-teal-700"
                        to={`/candidates/${candidate.id}/eligibility`}
                      >
                        Avaliar critérios
                      </Link>
                    )}
                    {canWrite && (
                      <Link
                        className="font-semibold text-teal-700"
                        to={`/candidates/${candidate.id}/edit`}
                      >
                        Editar candidato
                      </Link>
                    )}
                    {(canWrite || getConsent(candidate.id)) && (
                      <button
                        type="button"
                        onClick={() => setConsentCandidateId(candidate.id)}
                        className="font-semibold text-teal-700"
                      >
                        {getConsent(candidate.id)
                          ? "Ver registro"
                          : "Registrar consentimento"}
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
        <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-500">
          Exibindo {visible.length} de {candidates.length} candidatos
          provisórios.
        </div>
      </section>
      {inclusionCandidate && canPrepareInclusion && (
        <CandidateInclusionDialog
          candidate={inclusionCandidate}
          consent={getConsent(inclusionCandidate.id)}
          evaluation={getEvaluation(inclusionCandidate.id)}
          existingPreview={getInclusionPreview(inclusionCandidate.id)}
          canPrepare={canPrepareInclusion}
          onClose={() => setInclusionCandidateId(null)}
          onPrepare={(candidateId, criteria) => {
            prepareInclusionPreview(candidateId, criteria);
            setInclusionCandidateId(null);
            setInclusionNotice(
              "Prévia de solicitação registrada SOMENTE nesta sessão. Nenhum candidato foi incluído e nenhuma requisição de inclusão foi enviada à API.",
            );
          }}
        />
      )}
      {consentCandidate && (
        <CandidateConsentDialog
          key={consentCandidate.id}
          candidate={consentCandidate}
          existingConsent={getConsent(consentCandidate.id)}
          canRegister={canWrite}
          onClose={() => setConsentCandidateId(null)}
          onSave={(candidateId, draft) => {
            recordConsent(candidateId, draft);
            setConsentCandidateId(null);
            setConsentNotice(
              "Consentimento SIMULADO registrado somente nesta sessão. Nenhum dado foi enviado à API.",
            );
          }}
        />
      )}
    </main>
  );
}
