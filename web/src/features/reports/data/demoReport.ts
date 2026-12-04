import type { StudyRecruitmentReport } from "../types";

// Relatório fictício para a interface (task #4198). Os números são coerentes entre si, mas não
// vêm de nenhum estudo: a task de integração troca esta fonte pelo endpoint do relatório.
export function buildDemoReport(studyId: string): StudyRecruitmentReport {
  return {
    studyId,
    generatedAt: new Date().toISOString(),
    recruitment: {
      candidates: 24,
      eligible: 15,
      ineligible: 6,
      pendingEligibility: 3,
      consented: 14,
      included: 12,
      withdrawn: 2,
      activeParticipants: 10,
    },
    followUp: {
      plannedVisits: 3,
      scheduledVisits: 27,
      completedVisits: 17,
      absentVisits: 3,
      cancelledVisits: 1,
      pendingVisits: 6,
    },
    visitsByProtocol: [
      { plannedVisitId: `${studyId}-v1`, visitName: "Triagem", visitOrder: 1, scheduled: 12, completed: 10, absent: 1, cancelled: 1, pending: 0 },
      { plannedVisitId: `${studyId}-v2`, visitName: "Visita de acompanhamento", visitOrder: 2, scheduled: 10, completed: 6, absent: 2, cancelled: 0, pending: 2 },
      { plannedVisitId: `${studyId}-v3`, visitName: "Encerramento", visitOrder: 3, scheduled: 5, completed: 1, absent: 0, cancelled: 0, pending: 4 },
    ],
    visitsByStatus: { AGENDADA: 6, REALIZADA: 17, AUSENTE: 3, CANCELADA: 1 },
  };
}