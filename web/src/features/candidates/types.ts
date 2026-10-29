// Modelo PROVISÓRIO de interface da Task #3613.
// Os campos e status definitivos serão ajustados aos DTOs na Task #3614.
export type Candidate = {
  id: string;
  name: string;
  email: string;
  phone: string;
  studyId: string;
  studyTitle: string;
  createdAt: string;
};

export type CandidateInput = Omit<Candidate, "id" | "createdAt">;
export type CandidateFormValues = Omit<CandidateInput, "studyTitle">;
export type CandidateField = keyof CandidateFormValues;
export type CandidateFormErrors = Partial<Record<CandidateField, string>>;
