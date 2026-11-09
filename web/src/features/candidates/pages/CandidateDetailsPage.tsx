import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../../auth/context/AuthContext";
import { getErrorMessage } from "../../../shared/api/apiErrors";
import { FeedbackMessage } from "../../../shared/components/FeedbackMessage";
import { useCandidates } from "../context/CandidatesContext";
import { canAccessRole, routePermissions } from "../../auth/access";
import { RealCandidateConsentPanel } from "../consent/RealCandidateConsentPanel";
import { RealCandidateInclusionPanel } from "../inclusion/RealCandidateInclusionPanel";
import { fromCandidateApi, getCandidateById } from "../services/CandidatesApi";
import type { Candidate } from "../types";

export function CandidateDetailsPage() {
  const { studyId, candidateId } = useParams();
  const { token, isDemo, user } = useAuth();
  const { candidates, studies } = useCandidates();
  const [record, setRecord] = useState<Candidate | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    // Evita setState síncrono dentro do effect e cancela atualizações obsoletas.
    void Promise.resolve().then(async () => {
      if (controller.signal.aborted) return;
      if (!studyId || !candidateId) {
        setRecord(null);
        setError(null);
        setLoading(false);
        return;
      }
      if (isDemo) {
        setRecord(
          candidates.find(
            (item) => item.id === candidateId && item.studyId === studyId,
          ) ?? null,
        );
        setError(null);
        setLoading(false);
        return;
      }
      if (!token) {
        setRecord(null);
        setError("É necessário fazer login.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const api = await getCandidateById(
          token,
          studyId,
          candidateId,
          controller.signal,
        );
        if (controller.signal.aborted) return;
        setRecord(
          fromCandidateApi(
            api,
            studies.find((study) => study.id === studyId)?.title ??
              "Estudo vinculado",
          ),
        );
      } catch (error: unknown) {
        if (!controller.signal.aborted) {
          setRecord(null);
          setError(getErrorMessage(error));
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    });

    return () => controller.abort();
  }, [studyId, candidateId, token, isDemo, candidates, studies]);

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-8">
      <Link to="/candidates" className="text-sm font-semibold text-teal-700">
        ← Voltar para candidatos
      </Link>
      <h1 className="mt-6 text-3xl font-bold text-slate-900">
        Detalhes do candidato
      </h1>
      {loading && (
        <p role="status" className="mt-6">
          Consultando candidato...
        </p>
      )}
      {error && (
        <div className="mt-6">
          <FeedbackMessage tone="error">{error}</FeedbackMessage>
        </div>
      )}
      {!loading && !error && !record && (
        <div className="mt-6">
          <FeedbackMessage tone="error">
            Candidato não encontrado neste estudo.
          </FeedbackMessage>
        </div>
      )}
      {record && !loading && (
        <section className="mt-6 space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p>
            <strong>Identificador:</strong> {record.code}
          </p>
          <p>
            <strong>Nome fictício:</strong> {record.name}
          </p>
          <p>
            <strong>Estudo:</strong> {record.studyTitle}
          </p>
          <p>
            <strong>Status:</strong> {record.status}
          </p>
          <p>
            <strong>Cadastrado em:</strong>{" "}
            {new Date(record.createdAt).toLocaleString("pt-BR")}
          </p>
          <p className="text-xs text-slate-500">
            Consulta por ID à API RF08. Elegibilidade, consentimento e inclusão
            são consultados e persistidos pelas APIs RF09, RF10 e RF11. O status
            cadastral é independente da inclusão.
          </p>
        </section>
      )}
      {record && !loading && !isDemo && token && (
        <RealCandidateConsentPanel
          key={`${record.studyId}:${record.id}`}
          candidate={record}
          token={token}
          canRegister={canAccessRole(user?.role, routePermissions.consentWrite)}
        />
      )}
      {record && !loading && !isDemo && token && (
        <RealCandidateInclusionPanel
          key={`${record.studyId}:${record.id}:inclusion`}
          candidate={record}
          token={token}
          canInclude={canAccessRole(
            user?.role,
            routePermissions.inclusionWrite,
          )}
        />
      )}
    </main>
  );
}
