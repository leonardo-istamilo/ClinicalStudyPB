import { buildHistory } from "../buildHistory";
import { useResults } from "../../visits/results/context/ResultsContext";
import { useVisits } from "../../visits/context/VisitsContext";
import { useScheduling } from "../../visits/scheduling/context/SchedulingContext";
import { useSchedulableParticipants } from "../../visits/scheduling/hooks/useSchedulableParticipants";

// Histórico de um participante incluído. Só deriva os dados: quem usa precisa carregar visitas
// previstas, agendamentos e, para cada visita realizada, os resultados (como faz a página).
export function useParticipantHistory(studyId: string, participantId: string) {
  const { getVisits } = useVisits();
  const { getScheduledVisits } = useScheduling();
  const { getResults } = useResults();
  const { participants, loading, error, reload } = useSchedulableParticipants(studyId);

  const participant = participants.find((item) => item.id === participantId);
  const { entries, summary } = buildHistory({
    participantId,
    scheduledVisits: getScheduledVisits(studyId),
    plannedVisits: getVisits(studyId),
    getResults,
  });

  return { participant, entries, summary, loading, error, reload };
}