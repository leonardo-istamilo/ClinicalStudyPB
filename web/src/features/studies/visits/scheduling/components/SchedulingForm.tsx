import { useState } from "react";
import type { ChangeEvent, SubmitEvent } from "react";
import { Link } from "react-router-dom";
import { FeedbackMessage } from "../../../../../shared/components/FeedbackMessage";
import { FormField } from "../../components/FormField";
import { inputClass } from "../../components/FormStyles";
import { formatVisitDay, type PlannedVisit } from "../../types";
import type { SchedulableParticipant, ScheduledVisit } from "../types";
import { StudySelect, type StudyOption } from "./StudySelect";
import {
  emptySchedulingForm,
  expectedDate,
  formatDateOnly,
  validateSchedulingForm,
  type SchedulingFormErrors,
  type SchedulingFormField,
  type SchedulingFormValues,
} from "../validation/schedulingValidation";

type SchedulingFormProps = {
  studies: StudyOption[];
  studyId: string;
  onStudyChange: (studyId: string) => void;
  participants: SchedulableParticipant[];
  plannedVisits: PlannedVisit[];
  existing: ScheduledVisit[];
  cancelTo: string;
  submitting: boolean;
  requestError: string | null;
  onSubmit: (values: SchedulingFormValues) => void | Promise<void>;
};

const fieldOrder: SchedulingFormField[] = ["participantId", "plannedVisitId", "date", "time"];

export function SchedulingForm({
  studies,
  studyId,
  onStudyChange,
  participants,
  plannedVisits,
  existing,
  cancelTo,
  submitting,
  requestError,
  onSubmit,
}: SchedulingFormProps) {
  const [values, setValues] = useState<SchedulingFormValues>(emptySchedulingForm);
  const [errors, setErrors] = useState<SchedulingFormErrors>({});

  function handleChange(field: SchedulingFormField) {
    return (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setValues((current) => ({ ...current, [field]: event.target.value }));
      // Participante e visita se influenciam (duplicidade): limpa os dois erros.
      setErrors((current) => ({
        ...current,
        [field]: undefined,
        ...(field === "participantId" ? { plannedVisitId: undefined } : {}),
        ...(field === "plannedVisitId" ? { participantId: undefined } : {}),
      }));
    };
  }

  function describedBy(field: SchedulingFormField, hasHint = false) {
    if (errors[field]) return `${field}-error`;
    return hasHint ? `${field}-hint` : undefined;
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validateSchedulingForm(values, { existing, plannedVisits });
    setErrors(found);
    const firstInvalid = fieldOrder.find((field) => found[field]);
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus();
      return;
    }
    void onSubmit(values);
  }

  const participant = participants.find((item) => item.id === values.participantId);
  const visit = plannedVisits.find((item) => item.id === values.plannedVisitId);
  const expected = participant && visit ? expectedDate(participant.includedAt, visit) : null;
  const visitHint = expected
    ? `Previsto pelo protocolo: ${formatDateOnly(expected)} (${formatVisitDay(visit!.day).toLowerCase()}).`
    : "Visitas previstas do protocolo do estudo.";

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
    >
      <p className="text-xs text-slate-500">
        Campos marcados com <span className="text-red-600">*</span> são obrigatórios.
      </p>

      {requestError && (
        <div className="mt-4">
          <FeedbackMessage tone="error">{requestError}</FeedbackMessage>
        </div>
      )}
      {Object.values(errors).some(Boolean) && (
        <div className="mt-4">
          <FeedbackMessage tone="error">
            <strong className="block font-semibold">Verifique as informações do formulário.</strong>
            <span>Corrija os campos destacados antes de agendar.</span>
          </FeedbackMessage>
        </div>
      )}

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <StudySelect
            studies={studies}
            value={studyId}
            onChange={onStudyChange}
            hint="Ao trocar o estudo, participantes e visitas são recarregados."
          />
        </div>

        <div className="sm:col-span-2">
          <FormField
            id="participantId"
            label="Participante"
            required
            error={errors.participantId}
            hint="Somente candidatos já incluídos no estudo."
          >
            <select
              id="participantId"
              value={values.participantId}
              onChange={handleChange("participantId")}
              aria-invalid={Boolean(errors.participantId)}
              aria-describedby={describedBy("participantId", true)}
              className={inputClass(Boolean(errors.participantId))}
            >
              <option value="">Selecione o participante</option>
              {participants.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.code ? `${item.name} (${item.code})` : item.name}
                </option>
              ))}
            </select>
          </FormField>
        </div>

        <div className="sm:col-span-2">
          <FormField
            id="plannedVisitId"
            label="Visita"
            required
            error={errors.plannedVisitId}
            hint={visitHint}
          >
            <select
              id="plannedVisitId"
              value={values.plannedVisitId}
              onChange={handleChange("plannedVisitId")}
              aria-invalid={Boolean(errors.plannedVisitId)}
              aria-describedby={describedBy("plannedVisitId", true)}
              className={inputClass(Boolean(errors.plannedVisitId))}
            >
              <option value="">Selecione a visita</option>
              {[...plannedVisits]
                .sort((a, b) => a.order - b.order)
                .map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.order}. {item.name} — {formatVisitDay(item.day)}
                  </option>
                ))}
            </select>
          </FormField>
        </div>

        <FormField id="date" label="Data" required error={errors.date}>
          <input
            id="date"
            type="date"
            value={values.date}
            onChange={handleChange("date")}
            aria-invalid={Boolean(errors.date)}
            aria-describedby={describedBy("date")}
            className={inputClass(Boolean(errors.date))}
          />
        </FormField>

        <FormField id="time" label="Horário" required error={errors.time}>
          <input
            id="time"
            type="time"
            value={values.time}
            onChange={handleChange("time")}
            aria-invalid={Boolean(errors.time)}
            aria-describedby={describedBy("time")}
            className={inputClass(Boolean(errors.time))}
          />
        </FormField>
      </div>

      <div className="mt-8 flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
        <Link
          to={cancelTo}
          className="rounded-xl border border-slate-300 px-5 py-3 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Cancelar
        </Link>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-300 disabled:opacity-60"
        >
          {submitting ? "Agendando..." : "Agendar visita"}
        </button>
      </div>
    </form>
  );
}
