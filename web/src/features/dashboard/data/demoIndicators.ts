import type { StudyIndicators } from "../types";

// Indicadores fictícios usados na sessão de demonstração.
export function buildDemoIndicators(studyId: string, limit: number, generatedAt: string): StudyIndicators {
  const totalIncluded = 12;
  return {
    studyId,
    generatedAt,
    candidates: { total: 24, byStatus: { CADASTRADO: 24 } },
    participants: {
      limit,
      totalIncluded,
      active: 10,
      withdrawn: 2,
      remainingSlots: Math.max(0, limit - totalIncluded),
      occupancyRate: limit > 0 ? (100 * totalIncluded) / limit : 0,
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
