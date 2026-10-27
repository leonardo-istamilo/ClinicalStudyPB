import type { Study, StudyRequest } from "../types";
 
// Valores do formulário ficam como texto (é o que os inputs entregam).
export type StudyFormValues = {
  title: string;
  objective: string;
  responsibleId: string;
  startDate: string; // AAAA-MM-DD (input type="date")
  endDate: string; // vazio quando ainda não definida
  participantLimit: string;
};
 
export type StudyFormField = keyof StudyFormValues;
export type StudyFormErrors = Partial<Record<StudyFormField, string>>;
 
export const emptyStudyForm: StudyFormValues = {
  title: "",
  objective: "",
  responsibleId: "",
  startDate: "",
  endDate: "",
  participantLimit: "",
};
 
export const TITLE_MAX = 200;
export const OBJECTIVE_MAX = 2000;
export const PARTICIPANTS_MAX = 10000;
 
export function studyToFormValues(study: Study): StudyFormValues {
  return {
    title: study.title,
    objective: study.objective,
    responsibleId: study.responsible.id,
    startDate: study.startDate,
    endDate: study.endDate,
    participantLimit: String(study.participantLimit),
  };
}
 
// Corpo do POST/PUT (RF04). O status não entra: o gerenciamento de estados é o RF07.
export function toStudyPayload( values: StudyFormValues): StudyRequest {
  return {
    title: values.title.trim(),
    objective: values.objective.trim(),
    responsibleId: values.responsibleId,
    startDate: values.startDate,
    endDate: values.endDate,
    participantLimit: Number(values.participantLimit),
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
 
  if (!values.responsibleId)
    errors.responsibleId = "Selecione o responsável pelo estudo.";
 
  if (!values.startDate) errors.startDate = "Informe a data de início.";
 
  if (values.endDate && values.startDate && values.endDate < values.startDate)
    errors.endDate = "A data de término não pode ser anterior à data de início.";
 
  const limitText = values.participantLimit.trim();
  if (!limitText)
    errors.participantLimit = "Informe o limite de participantes.";
  else if (!/^\d+$/.test(limitText))
    errors.participantLimit = "Informe um número inteiro, sem sinais ou decimais.";
  else {
    const limit = Number(limitText);
    if (limit < 1)
      errors.participantLimit = "O limite deve ser de pelo menos 1 participante.";
    else if (limit > PARTICIPANTS_MAX)
      errors.participantLimit = `O limite deve ser de no máximo ${PARTICIPANTS_MAX.toLocaleString("pt-BR")} participantes.`;
  }
 
  return errors;
}
 