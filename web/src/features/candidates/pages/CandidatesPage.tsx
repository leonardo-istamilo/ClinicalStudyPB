import { useCallback, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { canAccessRole, routePermissions } from "../../auth/access";
import { useAuth } from "../../auth/context/AuthContext";
import { FeedbackMessage } from "../../../shared/components/FeedbackMessage";
import { useCandidates } from "../context/CandidatesContext";
import { CandidateConsentDialog } from "../components/CandidateConsentDialog";
import { RealCandidateConsentPanel } from "../consent/RealCandidateConsentPanel";
import { useCandidateConsents } from "../consent/hooks/useCandidateConsents";
import { CandidateInclusionDialog } from "../components/CandidateInclusionDialog";
import { RealCandidateInclusionPanel } from "../inclusion/RealCandidateInclusionPanel";
import { useIncludedParticipants } from "../inclusion/hooks/useIncludedParticipants";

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
    loadingCandidates,
    candidatesError,
    studies: availableStudies,
    loadingStudies,
    studiesError,
    studiesTruncated,
    refreshCandidates,
    getConsent,
    recordConsent,
    simulatedConsentCount,
    getEvaluation,
    getInclusionPreview,
    prepareInclusionPreview,
  } = useCandidates();
  const { user, isDemo, token } = useAuth();
  const consentOverview = useCandidateConsents(candidates, token, !isDemo);
  const inclusionOverview = useIncludedParticipants(candidates, token, !isDemo);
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
  const canRegisterConsent = canAccessRole(
    user?.role,
    routePermissions.consentWrite,
  );
  const closeRealConsent = useCallback(() => setConsentCandidateId(null), []);
  // A prévia da #3638 permanece apenas no DEV; a inclusão RF11 real usa a API.
  const canPrepareInclusion =
    isDemo && canAccessRole(user?.role, routePermissions.inclusionPreviewWrite);
  const canViewInclusion = canAccessRole(
    user?.role,
    routePermissions.inclusionRead,
  );
  const canInclude = canAccessRole(user?.role, routePermissions.inclusionWrite);
  const canEvaluate = canAccessRole(
    user?.role,
    routePermissions.eligibilityRead,
  );
  const consentStatus = (id: string): string => {
    if (isDemo)
      return getConsent(id) ? "Registrado (simulado)" : "Não registrado";
    const info = consentOverview.lookup(id);
    if (info.status === "registered")
      return info.consent.decision === "RECUSADO"
        ? "Recusado (API)"
        : "Registrado (API)";
    if (info.status === "none") return "Não registrado";
    if (info.status === "error") return "Erro na consulta";
    return "Consultando...";
  };
  const consentAction = (id: string): string => {
    if (
      consentStatus(id).startsWith("Registrado") ||
      consentStatus(id).startsWith("Recusado")
    )
      return "Ver registro";
    if (isDemo || canRegisterConsent) return "Registrar consentimento";
    return "Consultar consentimento";
  };
  const inclusionStatus = (candidateId: string, studyId: string): string => {
    if (isDemo)
      return getInclusionPreview(candidateId)
        ? "Prévia registrada (local)"
        : "Não solicitada";
    const result = inclusionOverview.lookup(studyId, candidateId);
    if (result.status === "included") return "Incluído (API)";
    if (result.status === "not_included") return "Não incluído";
    if (result.status === "error") return "Erro na consulta";
    return "Consultando...";
  };
  const inclusionAction = (candidateId: string, studyId: string) => {
    const lookup = inclusionOverview.lookup(studyId, candidateId);
    if (lookup.status === "included") return "Ver inclusão";
    return canInclude ? "Incluir participante" : "Consultar inclusão";
  };
  const noticeValue = (location.state as { notice?: unknown } | null)?.notice;
  const notice = typeof noticeValue === "string" ? noticeValue : null;

  const studies = useMemo(
    () => [
      ...new Map([
        ...availableStudies.map(
          (study) => [study.id, { id: study.id, title: study.title }] as const,
        ),
        ...candidates.map(
          (candidate) =>
            [
              candidate.studyId,
              { id: candidate.studyId, title: candidate.studyTitle },
            ] as const,
        ),
      ]).values(),
    ],
    [availableStudies, candidates],
  );

  const consentCandidate = candidates.find(
    (candidate) => candidate.id === consentCandidateId,
  );

  const inclusionCandidate = candidates.find(
    (candidate) => candidate.id === inclusionCandidateId,
  );

  const visible = candidates.filter((candidate) => {
    const matchesText = normalize(
      `${candidate.name} ${candidate.code}`,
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
            {isDemo
              ? "Modo DEV: RF08–RF11 demonstrativos."
              : "RF08–RF11 integrados à API."}
          </strong>{" "}
          {isDemo
            ? "Candidatos, avaliações, consentimentos e prévias são locais e desaparecem ao atualizar."
            : "Candidatos, avaliações, consentimentos e inclusões são persistidos nas APIs RF08–RF11. Inclusão ocupa uma vaga; a prévia local fica apenas em DEV. Edição de candidatos indisponível."}{" "}
          Utilize apenas nomes e identificadores fictícios. No modo real, a
          inclusão é efetiva e validada pelo servidor.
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

      {!isDemo && (loadingStudies || loadingCandidates) && (
        <p role="status" className="mt-4 text-sm text-slate-600">
          Carregando candidatos dos estudos...
        </p>
      )}
      {!isDemo && studiesTruncated && (
        <p role="status" className="mt-3 text-sm text-amber-800">
          A lista de estudos foi limitada a 1.000 registros; alguns candidatos
          podem não ser exibidos.
        </p>
      )}
      {!isDemo && (studiesError || candidatesError) && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <FeedbackMessage tone="error">
            {studiesError ?? candidatesError}
          </FeedbackMessage>
          <button
            type="button"
            onClick={refreshCandidates}
            className="rounded-lg border border-teal-700 px-3 py-2 text-sm font-semibold text-teal-800"
          >
            Tentar novamente
          </button>
        </div>
      )}
      {!isDemo && consentOverview.errorCount > 0 && (
        <div className="mt-4 flex items-center gap-3">
          <FeedbackMessage tone="error">
            Não foi possível consultar o consentimento de{" "}
            {consentOverview.errorCount} candidato(s). Não interprete falhas de
            conexão como ausência de consentimento.
          </FeedbackMessage>
          <button
            type="button"
            onClick={consentOverview.refresh}
            className="rounded-lg border border-teal-700 px-3 py-2 text-sm font-semibold text-teal-800"
          >
            Reconsultar
          </button>
        </div>
      )}
      {!isDemo && inclusionOverview.errorCount > 0 && (
        <div className="mt-4 flex items-center gap-3">
          <FeedbackMessage tone="error">
            Não foi possível consultar os participantes incluídos em{" "}
            {inclusionOverview.errorCount} estudo(s). Não interprete falhas de
            consulta como ausência de inclusão.
          </FeedbackMessage>
          <button
            type="button"
            onClick={inclusionOverview.refresh}
            className="rounded-lg border border-teal-700 px-3 py-2 text-sm font-semibold text-teal-800"
          >
            Reconsultar inclusões
          </button>
        </div>
      )}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">
            {isDemo
              ? "Candidatos na simulação"
              : "Candidatos consultados na API"}
          </p>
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
            {isDemo
              ? "Consentimentos simulados nesta sessão"
              : "Consentimentos confirmados pela API"}
          </p>
          <strong className="mt-1 block text-3xl text-slate-900">
            {isDemo
              ? simulatedConsentCount
              : consentOverview.loading
                ? "…"
                : `${consentOverview.registeredCount}${consentOverview.errorCount ? " (parcial)" : ""}`}
          </strong>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">
            {isDemo
              ? "Prévias locais de inclusão"
              : "Participantes incluídos (API)"}
          </p>
          <strong className="mt-1 block text-3xl text-slate-900">
            {isDemo
              ? candidates.filter((candidate) =>
                  Boolean(getInclusionPreview(candidate.id)),
                ).length
              : inclusionOverview.loading
                ? "…"
                : `${inclusionOverview.includedCount}${inclusionOverview.errorCount ? " (parcial)" : ""}`}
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
              Busca e filtros locais sobre os candidatos{" "}
              {isDemo ? "simulados" : "carregados dos estudos"}.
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
                placeholder="Nome ou identificador"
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
                ? loadingCandidates && !isDemo
                  ? "Carregando candidatos..."
                  : "Nenhum candidato encontrado."
                : "Nenhum candidato corresponde aos filtros."}
            </p>
            <p className="mt-2 text-sm text-slate-500">
              {candidates.length === 0
                ? isDemo
                  ? "Cadastre um candidato fictício para iniciar os testes."
                  : "Cadastre um candidato usando o perfil COORDENADOR, ou confira os filtros e os avisos de carregamento."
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
                  Candidatos cadastrados por estudo
                </caption>
                <thead className="border-y border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th scope="col" className="px-6 py-4">
                      Nome
                    </th>
                    <th scope="col" className="px-6 py-4">
                      Identificador
                    </th>
                    <th scope="col" className="px-6 py-4">
                      Estudo vinculado
                    </th>
                    <th scope="col" className="px-6 py-4">
                      Consentimento {isDemo ? "(simulação)" : "(API)"}
                    </th>
                    <th scope="col" className="px-6 py-4">
                      Elegibilidade
                    </th>
                    <th scope="col" className="px-6 py-4">
                      Inclusão {isDemo ? "(prévia)" : "(API)"}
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
                        {candidate.code}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {candidate.studyTitle}
                        <span className="mt-1 block text-xs text-slate-400">
                          {candidate.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${consentStatus(candidate.id).startsWith("Registrado") ? "bg-teal-50 text-teal-800" : "bg-slate-100 text-slate-600"}`}
                        >
                          {consentStatus(candidate.id)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-600">
                        {isDemo
                          ? getEvaluation(candidate.id)
                            ? "Avaliada localmente"
                            : "Não avaliada"
                          : "Ver resultado no histórico"}
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-600">
                        <span
                          className={`rounded-full px-2.5 py-1 font-semibold ${
                            inclusionOverview.lookup(
                              candidate.studyId,
                              candidate.id,
                            ).status === "included" && !isDemo
                              ? "bg-teal-50 text-teal-800"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {inclusionStatus(candidate.id, candidate.studyId)}
                        </span>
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
                          {!isDemo && canViewInclusion && (
                            <button
                              type="button"
                              onClick={() =>
                                setInclusionCandidateId(candidate.id)
                              }
                              className="font-semibold text-teal-700 hover:underline"
                            >
                              {inclusionAction(candidate.id, candidate.studyId)}
                            </button>
                          )}
                          {canEvaluate && (
                            <Link
                              className="font-semibold text-teal-700 hover:underline"
                              to={`/candidates/${candidate.id}/eligibility`}
                            >
                              {isDemo
                                ? "Avaliar critérios"
                                : "Avaliações / histórico"}
                            </Link>
                          )}
                          <Link
                            className="font-semibold text-teal-700 hover:underline"
                            to={`/studies/${candidate.studyId}/candidates/${candidate.id}`}
                          >
                            Detalhes
                          </Link>
                          {isDemo && canWrite && (
                            <Link
                              className="font-semibold text-teal-700 hover:underline"
                              to={`/candidates/${candidate.id}/edit`}
                            >
                              Editar (DEV)
                            </Link>
                          )}
                          {(
                            isDemo
                              ? canWrite || !!getConsent(candidate.id)
                              : true
                          ) ? (
                            <button
                              type="button"
                              onClick={() =>
                                setConsentCandidateId(candidate.id)
                              }
                              className="font-semibold text-teal-700 hover:underline"
                            >
                              {consentAction(candidate.id)}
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
                    Código: {candidate.code} · Status: {candidate.status}
                  </p>
                  <p className="text-slate-500">
                    Estudo: {candidate.studyTitle}
                  </p>
                  <p className="text-slate-600">
                    Elegibilidade:{" "}
                    {isDemo
                      ? getEvaluation(candidate.id)
                        ? "Avaliada localmente"
                        : "Não avaliada"
                      : "Ver resultado no histórico"}
                  </p>
                  <p className="text-slate-600">
                    Consentimento: {consentStatus(candidate.id)}
                  </p>
                  <p className="text-slate-600">
                    Inclusão: {inclusionStatus(candidate.id, candidate.studyId)}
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
                    {!isDemo && canViewInclusion && (
                      <button
                        type="button"
                        onClick={() => setInclusionCandidateId(candidate.id)}
                        className="font-semibold text-teal-700"
                      >
                        {inclusionAction(candidate.id, candidate.studyId)}
                      </button>
                    )}
                    {canEvaluate && (
                      <Link
                        className="font-semibold text-teal-700"
                        to={`/candidates/${candidate.id}/eligibility`}
                      >
                        {isDemo
                          ? "Avaliar critérios"
                          : "Avaliações / histórico"}
                      </Link>
                    )}
                    <Link
                      className="font-semibold text-teal-700"
                      to={`/studies/${candidate.studyId}/candidates/${candidate.id}`}
                    >
                      Detalhes
                    </Link>
                    {isDemo && canWrite && (
                      <Link
                        className="font-semibold text-teal-700"
                        to={`/candidates/${candidate.id}/edit`}
                      >
                        Editar (DEV)
                      </Link>
                    )}
                    {(isDemo
                      ? canWrite || !!getConsent(candidate.id)
                      : true) && (
                      <button
                        type="button"
                        onClick={() => setConsentCandidateId(candidate.id)}
                        className="font-semibold text-teal-700"
                      >
                        {consentAction(candidate.id)}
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
          {isDemo ? "na simulação" : "carregados da API"}.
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
      {inclusionCandidate && !isDemo && token && canViewInclusion && (
        <RealCandidateInclusionPanel
          key={`${inclusionCandidate.studyId}:${inclusionCandidate.id}`}
          candidate={inclusionCandidate}
          token={token}
          canInclude={canInclude}
          onClose={() => setInclusionCandidateId(null)}
          onIncluded={() => {
            inclusionOverview.refresh();
            setInclusionNotice(
              "Inclusão confirmada pela API RF11. A situação será recuperada após atualizar a aplicação.",
            );
          }}
        />
      )}
      {consentCandidate &&
        (isDemo ? (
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
        ) : token ? (
          <RealCandidateConsentPanel
            key={consentCandidate.id}
            candidate={consentCandidate}
            token={token}
            canRegister={canRegisterConsent}
            onClose={closeRealConsent}
            onRegistered={() => {
              consentOverview.refresh();
              setConsentNotice(
                "Consentimento confirmado pela API RF10; dados recuperáveis após novo login.",
              );
            }}
          />
        ) : null)}
    </main>
  );
}
