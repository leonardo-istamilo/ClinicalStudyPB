import type { Study } from "../types";
 
// Valores do formulário ficam como texto (é o que os inputs entregam).
export type StudyFormValues = {
  title: string;
  objective: string;
  researcher: string;
  startDate: string; // AAAA-MM-DD (input type="date")
  endDate: string; // vazio quando ainda não definida
  maxParticipants: string;
};
 
export type StudyFormField = keyof StudyFormValues;
export type StudyFormErrors = Partial<Record<StudyFormField, string>>;
 
export const emptyStudyForm: StudyFormValues = {
  title: "",
  objective: "",
  researcher: "",
  startDate: "",
  endDate: "",
  maxParticipants: "",
};
 
export const TITLE_MAX = 120;
export const OBJECTIVE_MAX = 500;
export const RESEARCHER_MAX = 100;
export const PARTICIPANTS_MAX = 10000;
 
export function studyToFormValues(study: Study): StudyFormValues {
  return {
    title: study.title,
    objective: study.objective,
    researcher: study.researcher,
    startDate: study.startDate,
    endDate: study.endDate ?? "",
    maxParticipants: String(study.maxParticipants),
  };
}
 
// Campos do RF04. O status não entra aqui: o gerenciamento de estados é o RF07.
export function toStudyPayload(
  values: StudyFormValues,
): Omit<Study, "id" | "status"> {
  return {
    title: values.title.trim(),
    objective: values.objective.trim(),
    researcher: values.researcher.trim(),
    startDate: values.startDate,
    endDate: values.endDate || null,
    maxParticipants: Number(values.maxParticipants),
  };
}
 
export function validateStudyForm(values: StudyFormValues): StudyFormErrors {
  const errors: StudyFormErrors = {};
 
  const title = values.title.trim();
  if (!title) errors.title = "Informe o título do estudo.";
  else if (title.length < 3)
    errors.title = "O título deve ter pelo menos 3 caracteres.";
  else if (title.length > TITLE_MAX)
    errors.title = `O título deve ter no máximo ${TITLE_MAX} caracteres.`;
 
  const objective = values.objective.trim();
  if (!objective) errors.objective = "Informe o objetivo do estudo.";
  else if (objective.length < 10)
    errors.objective = "O objetivo deve ter pelo menos 10 caracteres.";
  else if (objective.length > OBJECTIVE_MAX)
    errors.objective = `O objetivo deve ter no máximo ${OBJECTIVE_MAX} caracteres.`;
 
  const researcher = values.researcher.trim();
  if (!researcher) errors.researcher = "Informe o responsável pelo estudo.";
  else if (researcher.length > RESEARCHER_MAX)
    errors.researcher = `O nome deve ter no máximo ${RESEARCHER_MAX} caracteres.`;
 
  if (!values.startDate) errors.startDate = "Informe a data de início.";
 
  if (values.endDate && values.startDate && values.endDate < values.startDate)
    errors.endDate = "A data de término não pode ser anterior à data de início.";
 
  if (!values.maxParticipants.trim())
    errors.maxParticipants = "Informe o limite de participantes.";
  else if (!/^\d+$/.test(values.maxParticipants.trim()))
    errors.maxParticipants = "Informe um número inteiro, sem sinais ou decimais.";
  else {
    const limit = Number(values.maxParticipants);
    if (limit < 1)
      errors.maxParticipants = "O limite deve ser de pelo menos 1 participante.";
    else if (limit > PARTICIPANTS_MAX)
      errors.maxParticipants = `O limite deve ser de no máximo ${PARTICIPANTS_MAX.toLocaleString("pt-BR")} participantes.`;
  }
 
  return errors;
}
 