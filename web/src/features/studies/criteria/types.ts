// RF05: critérios de inclusão e exclusão de um estudo.
// Alinhado com CriterionResponse/CriterionRequest do backend (criteria/*.java).
export type CriterionType = "INCLUSAO" | "EXCLUSAO";

export type Criterion = {
  id: string; // UUID da API; ids demo são gerados no front
  studyId: string;
  type: CriterionType;
  description: string;
  order: number;
  createdAt?: string;
};

// Corpo do POST/PUT (CriterionRequest): tipo, descrição e ordem.
export type CriterionInput = {
  type: CriterionType;
  description: string;
  order: number;
};

export const criterionTypeLabels: Record<CriterionType, string> = {
  INCLUSAO: "Inclusão",
  EXCLUSAO: "Exclusão",
};