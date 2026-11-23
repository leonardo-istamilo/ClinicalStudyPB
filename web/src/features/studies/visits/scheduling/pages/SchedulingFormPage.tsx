import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FeedbackMessage } from "../../../../../shared/components/FeedbackMessage";
import { useAuth } from "../../../../auth/context/AuthContext";
import { useApiErrorHandler } from "../../../../auth/hooks/useApiErrorHandler";
import { useStudies } from "../../../context/StudiesContext";
import { useVisits } from "../../context/VisitsContext";
import { SchedulingForm } from "../components/SchedulingForm";
import { StudySelect } from "../components/StudySelect";
import { useScheduling } from "../context/SchedulingContext";
import { useSchedulableParticipants } from "../hooks/useSchedulableParticipants";
import { toSchedulePayload, type SchedulingFormValues } from "../validation/schedulingValidation";

export function SchedulingFormPage() {
  const { studyId = "" } = useParams();
  const navigate = useNavigate();
  const { isDemo } = useAuth();
  const { studies } = useStudies();
  const { getVisits, getState: getVisitsState, loadVisits } = useVisits();
  const {
    getScheduledVisits,
    getState: getSchedulingState,
    loadScheduledVisits,
    scheduleVisit,
  } = useScheduling();
  const { participants, loading: loadingParticipants, error: participantsError, reload } =
    useSchedulableParticipants(studyId);
  const handleApiError = useApiErrorHandler();
  const [submitting, setSubmitting] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);
  const listPath = `/studies/${studyId}/scheduling`;
  const studyOptions = studies.some((study) => study.id === studyId)
    ? studies
    : [...studies, { id: studyId, title: "Estudo selecionado" }];

  useEffect(() => {
    const controller = new AbortController();
    void loadVisits(studyId, controller.signal);
    return () => controller.abort();
  }, [studyId, loadVisits]);

  // A verificação de duplicidade precisa da lista de agendamentos já carregada.
  useEffect(() => {
    const controller = new AbortController();
    void loadScheduledVisits(studyId, controller.signal);
    return () => controller.abort();
  }, [studyId, loadScheduledVisits]);

  const plannedVisits = getVisits(studyId);
  const { loading: loadingVisits, error: visitsError } = getVisitsState(studyId);
  const { loading: loadingScheduled, error: scheduledError } = getSchedulingState(studyId);
  const loading = loadingParticipants || loadingVisits || loadingScheduled;
  const loadError = participantsError ?? visitsError ?? scheduledError;
  // RF16: participante retirado não recebe novos agendamentos (o backend também recusa).
  const activeParticipants = participants.filter((item) => !item.withdrawnAt);

  function changeStudy(nextStudyId: string) {
    if (nextStudyId && nextStudyId !== studyId)
      navigate(`/studies/${nextStudyId}/scheduling/new`, { replace: true });
  }

  async function handleSubmit(values: SchedulingFormValues) {
    setSubmitting(true);
    setRequestError(null);
    try {
      await scheduleVisit(studyId, toSchedulePayload(values));
      navigate(listPath, {
        replace: true,
        state: {
          notice: isDemo
            ? "Visita agendada nesta demonstração (somente em memória)."
            : "Visita agendada com sucesso.",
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
      <Link to={listPath} className="text-sm font-medium text-teal-700 hover:underline">
        ← Voltar para agendamentos
      </Link>
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
        Agendar visita
      </h1>
      <p className="mt-2 text-sm text-slate-500 sm:text-base">
        Escolha o participante incluído, a visita do protocolo e o dia e horário do atendimento.
      </p>

      <div className="mt-6">
        {loadError && (
          <FeedbackMessage tone="error">
            <span>{loadError}</span>{" "}
            <button
              type="button"
              onClick={() => {
                reload();
                void loadVisits(studyId);
                void loadScheduledVisits(studyId);
              }}
              className="ml-2 font-semibold underline"
            >
              Tentar novamente
            </button>
          </FeedbackMessage>
        )}

        {loading && !loadError && (
          <p role="status" className="text-sm text-teal-700">
            Carregando participantes, visitas e agendamentos...
          </p>
        )}

        {/* Estudo sempre visível, inclusive quando não há participantes ou visitas. */}
        {!loading && !loadError && (activeParticipants.length === 0 || plannedVisits.length === 0) && (
          <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <StudySelect
              studies={studyOptions}
              value={studyId}
              onChange={changeStudy}
            />
          </div>
        )}

        {!loading && !loadError && participants.length === 0 && (
          <EmptyState
            title="Nenhum participante incluído neste estudo."
            text="Inclua um candidato elegível, com aceite registrado, para poder agendar suas visitas."
            to="/candidates"
            action="Ir para candidatos"
          />
        )}
        {!loading && !loadError && participants.length > 0 && activeParticipants.length === 0 && (
          <EmptyState
            title="Todos os participantes deste estudo foram retirados."
            text="Participantes retirados não recebem novos agendamentos."
            to={`/studies/${studyId}/participants`}
            action="Ver participantes"
          />
        )}
        {!loading && !loadError && activeParticipants.length > 0 && plannedVisits.length === 0 && (
          <EmptyState
            title="Este estudo não tem visitas previstas."
            text="O pesquisador precisa cadastrar as visitas do protocolo antes de agendar."
            to={`/studies/${studyId}/visits`}
            action="Ver visitas previstas"
          />
        )}

        {!loading && !loadError && activeParticipants.length > 0 && plannedVisits.length > 0 && (
          <SchedulingForm
            key={studyId}
            studies={studyOptions}
            studyId={studyId}
            onStudyChange={changeStudy}
            participants={activeParticipants}
            plannedVisits={plannedVisits}
            existing={getScheduledVisits(studyId)}
            cancelTo={listPath}
            submitting={submitting}
            requestError={requestError}
            onSubmit={handleSubmit}
          />
        )}
      </div>
    </main>
  );
}

function EmptyState({
  title,
  text,
  to,
  action,
}: {
  title: string;
  text: string;
  to: string;
  action: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
      <p className="font-semibold text-slate-700">{title}</p>
      <p className="mt-2 text-sm text-slate-500">{text}</p>
      <Link
        to={to}
        className="mt-5 inline-block rounded-xl border border-teal-700 px-5 py-3 text-sm font-semibold text-teal-700 hover:bg-teal-50"
      >
        {action}
      </Link>
    </div>
  );
}
