import type { PlannedVisit } from "../../types";
import type { ScheduleVisitInput, ScheduledVisit } from "../types";

// Valores do formulário ficam como texto (é o que os inputs entregam).
export type SchedulingFormValues = {
  participantId: string;
  plannedVisitId: string;
  date: string; // yyyy-mm-dd
  time: string; // HH:mm
};

export type SchedulingFormField = keyof SchedulingFormValues;
export type SchedulingFormErrors = Partial<Record<SchedulingFormField, string>>;

export const emptySchedulingForm: SchedulingFormValues = {
  participantId: "",
  plannedVisitId: "",
  date: "",
  time: "",
};

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Converte data e hora locais (como digitadas) em ISO UTC; null se inválidas. */
export function toScheduledAt(date: string, time: string): string | null {
  if (!DATE_PATTERN.test(date) || !TIME_PATTERN.test(time)) return null;
  const [year, month, day] = date.split("-").map(Number);
  const [hours, minutes] = time.split(":").map(Number);
  const local = new Date(year, month - 1, day, hours, minutes);
  // Rejeita datas inexistentes, como 31/02, que o Date "corrige" em silêncio.
  if (
    local.getFullYear() !== year ||
    local.getMonth() !== month - 1 ||
    local.getDate() !== day
  ) {
    return null;
  }
  return local.toISOString();
}

export function toSchedulePayload(values: SchedulingFormValues): ScheduleVisitInput {
  const scheduledAt = toScheduledAt(values.date, values.time);
  if (!scheduledAt) throw new Error("Data ou horário inválidos.");
  return {
    includedParticipantId: values.participantId,
    plannedVisitId: values.plannedVisitId,
    scheduledAt,
  };
}

type ValidationContext = {
  existing: ScheduledVisit[];
  plannedVisits: PlannedVisit[];
  now?: Date;
};

export function validateSchedulingForm(
  values: SchedulingFormValues,
  { existing, plannedVisits, now = new Date() }: ValidationContext,
): SchedulingFormErrors {
  const errors: SchedulingFormErrors = {};

  if (!values.participantId) errors.participantId = "Selecione o participante.";

  if (!values.plannedVisitId) errors.plannedVisitId = "Selecione a visita.";
  else if (!plannedVisits.some((visit) => visit.id === values.plannedVisitId))
    errors.plannedVisitId = "Esta visita não faz parte do protocolo do estudo.";

  if (!values.date) errors.date = "Informe a data da visita.";
  else if (!DATE_PATTERN.test(values.date) || toScheduledAt(values.date, "00:00") === null)
    errors.date = "Informe uma data válida.";

  if (!values.time) errors.time = "Informe o horário da visita.";
  else if (!TIME_PATTERN.test(values.time)) errors.time = "Informe um horário válido (HH:mm).";

  if (!errors.date && !errors.time && values.date && values.time) {
    const scheduledAt = toScheduledAt(values.date, values.time);
    if (scheduledAt && new Date(scheduledAt).getTime() < now.getTime())
      errors.date = "O agendamento deve ser para uma data e horário futuros.";
  }

  // Um participante tem no máximo um agendamento por visita prevista.
  // Visitas canceladas não ocupam o lugar (a decisão final fica com o backend).
  if (
    values.participantId &&
    values.plannedVisitId &&
    !errors.plannedVisitId &&
    existing.some(
      (item) =>
        item.includedParticipantId === values.participantId &&
        item.plannedVisitId === values.plannedVisitId &&
        item.status !== "CANCELADA",
    )
  ) {
    errors.plannedVisitId = "Este participante já possui agendamento para esta visita.";
  }

  return errors;
}

/** Data prevista pelo protocolo: dia da inclusão + dia da visita. */
export function expectedDate(includedAt: string, visit: PlannedVisit): Date | null {
  const base = new Date(includedAt);
  if (Number.isNaN(base.getTime())) return null;
  const result = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  result.setDate(result.getDate() + visit.day);
  return result;
}

export function formatDateOnly(date: Date): string {
  return date.toLocaleDateString("pt-BR");
}

export function toDateInputValue(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}
