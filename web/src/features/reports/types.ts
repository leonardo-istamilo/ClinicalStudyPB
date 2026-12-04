import type { ScheduledVisitStatus } from "../studies/visits/scheduling/types";

// RF22: relatório consolidado de recrutamento e acompanhamento de um estudo.
// Alinhado com StudyRecruitmentReportResponse do backend (report/StudyRecruitmentReportResponse.java).
export type RecruitmentCounts = {
  candidates: number;
  eligible: number;
  ineligible: number;
  pendingEligibility: number;
  consented: number;
  included: number;
  withdrawn: number;
  activeParticipants: number;
};

export type FollowUpCounts = {
  plannedVisits: number;
  scheduledVisits: number;
  completedVisits: number;
  absentVisits: number;
  cancelledVisits: number;
  pendingVisits: number; // visitas ainda AGENDADAS
};

// Resumo por etapa do protocolo (visita prevista). `scheduled` é o total agendado, em qualquer situação.
export type VisitSummary = {
  plannedVisitId: string;
  visitName: string;
  visitOrder: number;
  scheduled: number;
  completed: number;
  absent: number;
  cancelled: number;
  pending: number;
};

export type StudyRecruitmentReport = {
  studyId: string;
  generatedAt: string; // ISO 8601
  recruitment: RecruitmentCounts;
  followUp: FollowUpCounts;
  visitsByProtocol: VisitSummary[];
  visitsByStatus: Record<ScheduledVisitStatus, number>;
};