import { useVisits } from "../../context/VisitsContext";
import { useScheduling } from "../../scheduling/context/SchedulingContext";
import { useSchedulableParticipants } from "../../scheduling/hooks/useSchedulableParticipants";
import { REALIZED_STATUS } from "../types";
import type { ScheduledVisitOption } from "../types";

// Visitas agendadas do estudo com status REALIZADA, já com o nome do participante e da visita.
// Só deriva os dados: quem usa precisa carregar visitas e agendamentos (loadVisits e
// loadScheduledVisits), como fazem as telas de agendamento.
export function useRealizedVisits(studyId: string) {
  const { getVisits } = useVisits();
  const { getScheduledVisits } = useScheduling();
  const { participants, loading, error, reload } = useSchedulableParticipants(studyId);

  const plannedVisits = getVisits(studyId);
  const options: ScheduledVisitOption[] = getScheduledVisits(studyId)
    .filter((item) => item.status === REALIZED_STATUS)
    .map((item) => {
      const participant = participants.find((p) => p.id === item.includedParticipantId);
      const plannedVisit = plannedVisits.find((v) => v.id === item.plannedVisitId);
      return {
        id: item.id,
        studyId: item.studyId,
        plannedVisitId: item.plannedVisitId,
        plannedVisitName: plannedVisit?.name ?? item.plannedVisitName ?? "Visita",
        participantName: participant?.name ?? "Participante",
        scheduledAt: item.scheduledAt,
        status: item.status,
      };
    })
    .sort((a, b) => new Date(b.scheduledAt).getTime() - new Date(a.scheduledAt).getTime());

  return { options, loading, error, reload };
}