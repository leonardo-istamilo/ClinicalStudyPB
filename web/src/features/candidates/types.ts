/** RF08 — contrato da API do backend (somente dados fictícios). */
export type Candidate = {
  id: string;
  studyId: string;
  studyTitle: string; // enriquecido pelo frontend, não retornado pela API
  code: string;
  name: string;
  status: "CADASTRADO";
  createdAt: string;
};

export type CandidateInput = Pick<Candidate, "code" | "name" | "studyId" | "studyTitle">;
export type CandidateFormValues = Pick<CandidateInput, "code" | "name" | "studyId">;
export type CandidateField = keyof CandidateFormValues;
export type CandidateFormErrors = Partial<Record<CandidateField, string>>;
