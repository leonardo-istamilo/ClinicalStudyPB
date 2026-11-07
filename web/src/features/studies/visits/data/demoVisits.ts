import type { PlannedVisit } from "../types";

// Visitas e atividades fictícias, geradas por estudo. Só existem em memória.
export function seedVisits(studyId: string): PlannedVisit[] {
  if (!studyId) return [];
  return [
    {
      id: `${studyId}-v1`,
      studyId,
      name: "Triagem",
      day: 0,
      description: "Primeiro contato com o participante incluído.",
      activities: [
        { id: `${studyId}-v1-a1`, visitId: `${studyId}-v1`, name: "Aferição de sinais vitais", description: "Pressão arterial, frequência cardíaca e temperatura.", order: 1 },
        { id: `${studyId}-v1-a2`, visitId: `${studyId}-v1`, name: "Coleta de exames laboratoriais", description: "", order: 2 },
      ],
    },
    {
      id: `${studyId}-v2`,
      studyId,
      name: "Visita de acompanhamento",
      day: 14,
      description: "",
      activities: [
        { id: `${studyId}-v2-a1`, visitId: `${studyId}-v2`, name: "Questionário de qualidade de vida", description: "", order: 1 },
        { id: `${studyId}-v2-a2`, visitId: `${studyId}-v2`, name: "Revisão de eventos adversos", description: "", order: 2 },
      ],
    },
    {
      id: `${studyId}-v3`,
      studyId,
      name: "Encerramento",
      day: 28,
      description: "Última visita prevista do protocolo.",
      activities: [
        { id: `${studyId}-v3-a1`, visitId: `${studyId}-v3`, name: "Avaliação final", description: "", order: 1 },
      ],
    },
  ];
}