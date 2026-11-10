import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { FeedbackMessage } from "../../../../shared/components/FeedbackMessage";
import { canAccessRole, routePermissions } from "../../../auth/access";
import { useAuth } from "../../../auth/context/AuthContext";
import { useApiErrorHandler } from "../../../auth/hooks/useApiErrorHandler";
import { useStudies } from "../../context/StudiesContext";
import type { Study } from "../../types";
import { VisitCard } from "../components/VisitCard";
import { useVisits } from "../context/VisitsContext";

export function StudyVisitsPage() {
  const { studyId = "" } = useParams();
  const { user, isDemo } = useAuth();
  const { getVisits, getState, loadVisits } = useVisits();
  const { studies, findStudyById } = useStudies();
  const handleApiError = useApiErrorHandler();
  const navigate = useNavigate();
  const location = useLocation();

  // Somente PESQUISADOR monta visitas e atividades; COORDENADOR apenas visualiza.
  const canWrite = canAccessRole(user?.role, routePermissions.visitsWrite);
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

  useEffect(() => {
    const controller = new AbortController();
    void loadVisits(studyId, controller.signal);
    return () => controller.abort();
  }, [studyId, loadVisits]);

  const studyTitle = knownStudy?.title ?? fetchedStudy?.title ?? "Estudo";
  const { loading, error } = getState(studyId);
  const visits = [...getVisits(studyId)].sort((a, b) => a.order - b.order);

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
            Visitas previstas
          </h1>
          <p className="mt-2 break-words text-sm text-slate-500 sm:text-base">{studyTitle}</p>
        </div>
        {canWrite && (
          <Link
            to={`/studies/${studyId}/visits/new`}
            className="inline-flex items-center rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800"
          >
            + Nova visita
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
          Você pode visualizar as visitas e atividades. O cadastro e a edição são
          feitos pelo pesquisador.
        </p>
      )}

      {error && (
        <div className="mt-6">
          <FeedbackMessage tone="error">
            <span>{error}</span>{" "}
            <button
              type="button"
              onClick={() => void loadVisits(studyId)}
              className="ml-2 font-semibold underline"
            >
              Tentar novamente
            </button>
          </FeedbackMessage>
        </div>
      )}
      {loading && (
        <p role="status" className="mt-6 text-sm text-teal-700">
          Carregando visitas...
        </p>
      )}

      {!loading && !error && visits.length > 0 && (
        <div className="mt-8 space-y-6">
          {visits.map((visit) => (
            <VisitCard key={visit.id} visit={visit} canWrite={canWrite} />
          ))}
        </div>
      )}
      {!loading && !error && visits.length === 0 && (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
          <p className="font-semibold text-slate-700">
            Nenhuma visita prevista cadastrada para este estudo.
          </p>
          {canWrite && (
            <p className="mt-2 text-sm text-slate-500">
              Use "+ Nova visita" para começar a montar o cronograma.
            </p>
          )}
        </div>
      )}

      {isDemo && (
        <p className="mt-6 text-xs leading-relaxed text-slate-500">
          Sessão demonstrativa: as visitas e atividades ficam somente em memória e
          voltam ao original ao atualizar a página.
        </p>
      )}
      
    </main>
  );
}