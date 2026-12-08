import type { StudyIndicators } from "../types";

// Indicadores fictícios para a interface (task #4192). Os números são coerentes entre si, mas não
// vêm de nenhum estudo: a task de integração troca esta fonte pelo endpoint de indicadores.
export function buildDemoIndicators(studyId: string, generatedAt: string): StudyIndicators {
  return {
    studyId,
    generatedAt,
    candidates: { total: 24, byStatus: { CADASTRADO: 24 } },
    participants: {
      limit: 40,
      totalIncluded: 12,
      active: 10,
      withdrawn: 2,
      remainingSlots: 30,
      occupancyRate: 25,
    },
    visits: {
      total: 27,
      scheduled: 6,
      completed: 17,
      absent: 3,
      cancelled: 1,
      attendanceRate: 85,
      byStatus: { AGENDADA: 6, REALIZADA: 17, AUSENTE: 3, CANCELADA: 1 },
    },
  };
}