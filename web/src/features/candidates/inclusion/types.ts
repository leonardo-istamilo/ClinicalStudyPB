// Task #3638 — registro EXCLUSIVAMENTE demonstrativo da preparação de inclusão.
// Não corresponde a participante incluído nem a operação persistida na API RF11.
export type LocalInclusionPreview = {
  candidateId: string;
  studyId: string;
  recordedAt: string;
  recordedById: string;
  criteriaSignature: string;
  kind: "LOCAL_PREVIEW";
};
