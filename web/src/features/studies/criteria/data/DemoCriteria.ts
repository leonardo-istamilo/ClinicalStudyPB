import type { Criterion } from "../types";

// Critérios fictícios da sessão demonstrativa. Mesmos textos e ids usados pela
// avaliação de elegibilidade (RF09), para as duas telas parecerem consistentes.
export function seedCriteria(studyId: string): Criterion[] {
  if (!studyId) return [];
  return [
    { id: `${studyId}-incl-1`, studyId, type: "INCLUSAO", order: 1, description: "Possui idade mínima definida no protocolo fictício?" },
    { id: `${studyId}-incl-2`, studyId, type: "INCLUSAO", order: 2, description: "Concorda em seguir as visitas previstas (simulação)?" },
    { id: `${studyId}-excl-1`, studyId, type: "EXCLUSAO", order: 1, description: "Apresenta fator de exclusão fictício do protocolo?" },
  ];
}