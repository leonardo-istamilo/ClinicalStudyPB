import type { PlannedVisit } from "../types";

// Visitas e atividades fictícias da sessão demonstrativa, geradas por estudo.
export function seedVisits(studyId: string): PlannedVisit[] {
  if (!studyId) return [];
  return [
    {
      id: `${studyId}-v1`,
      studyId,
      name: "Triagem",
      order: 1,
      day: 0,
      description: "Primeiro contato com o participante incluído.",
      windowBeforeDays: 0,
      windowAfterDays: 0,
      activities: [
        { id: `${studyId}-v1-a1`, visitId: `${studyId}-v1`, name: "Aferição de sinais vitais", description: "Pressão arterial, frequência cardíaca e temperatura.", order: 1 },
        { id: `${studyId}-v1-a2`, visitId: `${studyId}-v1`, name: "Coleta de exames laboratoriais", description: "", order: 2 },
      ],
    },
    {
      id: `${studyId}-v2`,
      studyId,
      name: "Visita de acompanhamento",
      order: 2,
      day: 14,
      description: "",
      windowBeforeDays: 1,
      windowAfterDays: 2,
      activities: [
        { id: `${studyId}-v2-a1`, visitId: `${studyId}-v2`, name: "Questionário de qualidade de vida", description: "", order: 1 },
        { id: `${studyId}-v2-a2`, visitId: `${studyId}-v2`, name: "Revisão de eventos adversos", description: "", order: 2 },
      ],
    },
    {
      id: `${studyId}-v3`,
      studyId,
      name: "Encerramento",
      order: 3,
      day: 28,
      description: "Última visita prevista do protocolo.",
      windowBeforeDays: 2,
      windowAfterDays: 2,
      activities: [
        { id: `${studyId}-v3-a1`, visitId: `${studyId}-v3`, name: "Avaliação final", description: "", order: 1 },
      ],
    },
  ];
}