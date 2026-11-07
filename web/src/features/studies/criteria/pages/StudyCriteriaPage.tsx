import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { FeedbackMessage } from "../../../../shared/components/FeedbackMessage";
import { canAccessRole, routePermissions } from "../../../auth/access";
import { useAuth } from "../../../auth/context/AuthContext";
import { useApiErrorHandler } from "../../../auth/hooks/useApiErrorHandler";
import { useStudies } from "../../context/StudiesContext";
import type { Study } from "../../types";
import { CriteriaGroup } from "../components/CriteriaGroup";
import { useCriteria } from "../context/CriteriaContext";

export function StudyCriteriaPage() {
  const { studyId = "" } = useParams();
  const { user, isDemo } = useAuth();
  const { getCriteria, getState, loadCriteria } = useCriteria();
  const { studies, findStudyById } = useStudies();
  const handleApiError = useApiErrorHandler();
  const navigate = useNavigate();
  const location = useLocation();

  // Somente PESQUISADOR cadastra e edita; COORDENADOR apenas visualiza.
  const canWrite = canAccessRole(user?.role, routePermissions.criteriaWrite);
  const knownStudy = studies.find((study) => study.id === studyId);
  const isKnown = Boolean(knownStudy);
  const [fetchedStudy, setFetchedStudy] = useState<Study | undefined>();

  useEffect(() => {
    if (!studyId || isKnown) return;
    let active = true;
    findStudyById(studyId)
      .then((result) => {
        if (active) setFetchedStudy(result);
      })
      .catch((err: unknown) => {
        if (active) handleApiError(err);
      });
    return () => {
      active = false;
    };
  }, [studyId, isKnown, findStudyById, handleApiError]);

  // Busca os critérios do estudo sempre que a tela é aberta.
  useEffect(() => {
    const controller = new AbortController();
    void loadCriteria(studyId, controller.signal);
    return () => controller.abort();
  }, [studyId, loadCriteria]);

  const studyTitle = knownStudy?.title ?? fetchedStudy?.title ?? "Estudo";
  const criteria = getCriteria(studyId);
  const { loading, error } = getState(studyId);
  const inclusion = criteria.filter((criterion) => criterion.type === "INCLUSAO");
  const exclusion = criteria.filter((criterion) => criterion.type === "EXCLUSAO");

  const noticeValue = (location.state as { notice?: unknown } | null)?.notice;
  const notice = typeof noticeValue === "string" ? noticeValue : undefined;

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-8 lg:py-10">
      <Link to="/studies" className="text-sm font-medium text-teal-700 hover:underline">
        ← Voltar para estudos
      </Link>
      <p className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-teal-700">
        Pesquisa / Estudos
      </p>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-5">
        <div className="min-w-0">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Critérios de elegibilidade
          </h1>
          <p className="mt-2 break-words text-sm text-slate-500 sm:text-base">
            {studyTitle}
          </p>
        </div>
        {canWrite && (
          <Link
            to={`/studies/${studyId}/criteria/new`}
            className="inline-flex items-center rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800"
          >
            + Novo critério
          </Link>
        )}
      </div>

      {notice && (
        <div className="mt-6">
          <FeedbackMessage
            tone="success"
            onDismiss={() =>
              navigate(`${location.pathname}${location.search}${location.hash}`, {
                replace: true,
                state: null,
              })
            }
          >
            {notice}
          </FeedbackMessage>
        </div>
      )}

      {!canWrite && (
        <p className="mt-6 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
          Você pode visualizar os critérios. O cadastro e a edição são feitos
          pelo pesquisador.
        </p>
      )}

      {error && (
        <div className="mt-6">
          <FeedbackMessage tone="error">
            <span>{error}</span>{" "}
            <button
              type="button"
              onClick={() => void loadCriteria(studyId)}
              className="ml-2 font-semibold underline"
            >
              Tentar novamente
            </button>
          </FeedbackMessage>
        </div>
      )}
      {loading && (
        <p role="status" className="mt-6 text-sm text-teal-700">
          Carregando critérios...
        </p>
      )}

      {!loading && !error && (
        <div className="mt-8 space-y-6">
          <CriteriaGroup studyId={studyId} type="INCLUSAO" criteria={inclusion} canWrite={canWrite} />
          <CriteriaGroup studyId={studyId} type="EXCLUSAO" criteria={exclusion} canWrite={canWrite} />
        </div>
      )}

      {isDemo && (
        <p className="mt-6 text-xs leading-relaxed text-slate-500">
          Ambiente demonstrativo: os critérios ficam somente em memória e voltam
          ao original ao atualizar a página. A integração com a API será feita em
          outra task.
        </p>
      )}
    </main>
  );
}