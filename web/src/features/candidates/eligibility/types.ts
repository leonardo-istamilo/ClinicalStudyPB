// RF09 — formato exclusivamente do frontend da Task #3621.
// A API de avaliação ainda não existe; adaptar estes tipos na #3622.
export type CriterionType = "INCLUSAO" | "EXCLUSAO";
export type StudyCriterion = {
  id: string;
  studyId: string;
  type: CriterionType;
  description: string;
  order: number;
  createdAt?: string;
};

// SIM/NAO descreve o fato verificado; a pergunta é diferente por tipo:
// INCLUSAO: atende? EXCLUSAO: o fator de exclusão está presente?
export type CriterionAnswer = "SIM" | "NAO";

export type LocalEligibilityEvaluation = {
  candidateId: string;
  studyId: string;
  recordedAt: string;
  recordedById: string;
  criteriaSignature: string;
  answers: Record<string, CriterionAnswer>;
  kind: "LOCAL_PREVIEW";
};
