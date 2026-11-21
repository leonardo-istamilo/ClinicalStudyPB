import { useState } from "react";
import type { ChangeEvent, SubmitEvent } from "react";
import { Link } from "react-router-dom";
import { FeedbackMessage } from "../../../../../shared/components/FeedbackMessage";
import { FormField } from "../../components/FormField";
import { inputClass } from "../../components/FormStyles";
import { formatDateTime } from "../../scheduling/types";
import type { VisitActivity } from "../../types";
import type { ScheduledVisitOption, VisitEvaluationResult } from "../types";
import {
  NOTES_MAX,
  RESULT_MAX,
  validateResultForm,
} from "../validation/ResultValidation";
import type {
  ResultFormErrors,
  ResultFormField,
  ResultFormValues,
} from "../validation/ResultValidation";

type ResultFormProps = {
  initialValues: ResultFormValues;
  scheduledVisits: ScheduledVisitOption[];
  getActivities: (scheduledVisit: ScheduledVisitOption) => VisitActivity[];
  getResults: (scheduledVisitId: string) => VisitEvaluationResult[];
  // Carregamento dos resultados já registrados da visita escolhida (para bloquear duplicidade).
  resultsState: { loading: boolean; error: string | null };
  onScheduledVisitChange: (scheduledVisitId: string) => void;
  cancelTo: string;
  submitting: boolean;
  requestError: string | null;
  onSubmit: (values: ResultFormValues) => void | Promise<void>;
};

type FieldElement = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

const fieldOrder: ResultFormField[] = [
  "scheduledVisitId",
  "visitActivityId",
  "resultValue",
  "notes",
];

export function ResultForm({
  initialValues,
  scheduledVisits,
  getActivities,
  getResults,
  resultsState,
  onScheduledVisitChange,
  cancelTo,
  submitting,
  requestError,
  onSubmit,
}: ResultFormProps) {
  const [values, setValues] = useState<ResultFormValues>(initialValues);
  const [errors, setErrors] = useState<ResultFormErrors>({});

  const selectedVisit = scheduledVisits.find((visit) => visit.id === values.scheduledVisitId);
  const activities = selectedVisit
    ? [...getActivities(selectedVisit)].sort((a, b) => a.order - b.order)
    : [];
  // O backend recusa um segundo resultado para a mesma atividade no mesmo agendamento.
  const usedActivityIds = new Set(
    selectedVisit ? getResults(selectedVisit.id).map((result) => result.visitActivityId) : [],
  );
  const hasFreeActivity = activities.some((activity) => !usedActivityIds.has(activity.id));

  function handleChange(field: ResultFormField) {
    return (event: ChangeEvent<FieldElement>) => {
      const value = event.target.value;
      if (field === "scheduledVisitId") onScheduledVisitChange(value);
      setValues((current) =>
        // Trocar a visita invalida a atividade escolhida, que pertence à visita anterior.
        field === "scheduledVisitId"
          ? { ...current, scheduledVisitId: value, visitActivityId: "" }
          : { ...current, [field]: value },
      );
      setErrors((current) => ({
        ...current,
        [field]: undefined,
        ...(field === "scheduledVisitId" ? { visitActivityId: undefined } : {}),
      }));
    };
  }

  function describedBy(field: ResultFormField, hasHint = false) {
    if (errors[field]) return `${field}-error`;
    return hasHint ? `${field}-hint` : undefined;
  }

  function activityHint(): string {
    if (!selectedVisit) return "Escolha primeiro a visita realizada.";
    if (resultsState.loading) return "Carregando os resultados já registrados desta visita...";
    if (resultsState.error)
      return "Não foi possível carregar os resultados já registrados; o servidor ainda impede resultados repetidos.";
    if (activities.length === 0) return "A visita prevista deste agendamento não tem atividades cadastradas.";
    if (!hasFreeActivity) return "Todas as atividades desta visita já têm resultado registrado.";
    return "Atividades com resultado já registrado não podem ser escolhidas novamente.";
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validateResultForm(values);
    setErrors(found);
    const firstInvalid = fieldOrder.find((field) => found[field]);
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus();
      return;
    }
    void onSubmit(values);
  }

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
            <strong className="block font-semibold">
              Verifique as informações do formulário.
            </strong>
            <span>Corrija os campos destacados antes de salvar.</span>
          </FeedbackMessage>
        </div>
      )}

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <FormField
            id="scheduledVisitId"
            label="Visita realizada"
            required
            error={errors.scheduledVisitId}
            hint={
              scheduledVisits.length === 0
                ? "Nenhuma visita realizada disponível. Somente visitas com situação Realizada aceitam resultados."
                : "Somente visitas com situação Realizada aceitam resultados."
            }
          >
            <select
              id="scheduledVisitId"
              value={values.scheduledVisitId}
              onChange={handleChange("scheduledVisitId")}
              disabled={scheduledVisits.length === 0}
              aria-invalid={Boolean(errors.scheduledVisitId)}
              aria-describedby={describedBy("scheduledVisitId", true)}
              className={inputClass(Boolean(errors.scheduledVisitId))}
            >
              <option value="">Selecione a visita</option>
              {scheduledVisits.map((visit) => (
                <option key={visit.id} value={visit.id}>
                  {visit.participantName} · {visit.plannedVisitName} · {formatDateTime(visit.scheduledAt)}
                </option>
              ))}
            </select>
          </FormField>
        </div>

        <div className="sm:col-span-2">
          <FormField
            id="visitActivityId"
            label="Atividade"
            required
            error={errors.visitActivityId}
            hint={activityHint()}
          >
            <select
              id="visitActivityId"
              value={values.visitActivityId}
              onChange={handleChange("visitActivityId")}
              disabled={!selectedVisit || activities.length === 0 || resultsState.loading}
              aria-invalid={Boolean(errors.visitActivityId)}
              aria-describedby={describedBy("visitActivityId", true)}
              className={inputClass(Boolean(errors.visitActivityId))}
            >
              <option value="">Selecione a atividade</option>
              {activities.map((activity) => {
                const used = usedActivityIds.has(activity.id);
                return (
                  <option key={activity.id} value={activity.id} disabled={used}>
                    {activity.name}
                    {used ? " (resultado já registrado)" : ""}
                  </option>
                );
              })}
            </select>
          </FormField>
        </div>

        <div className="sm:col-span-2">
          <FormField
            id="resultValue"
            label="Resultado"
            required
            error={errors.resultValue}
            hint={`Dado fictício. Ex.: "Pressão arterial fictícia: 120/80". ${values.resultValue.length}/${RESULT_MAX} caracteres`}
          >
            <textarea
              id="resultValue"
              rows={4}
              maxLength={RESULT_MAX}
              value={values.resultValue}
              onChange={handleChange("resultValue")}
              aria-invalid={Boolean(errors.resultValue)}
              aria-describedby={describedBy("resultValue", true)}
              className={inputClass(Boolean(errors.resultValue))}
            />
          </FormField>
        </div>

        <div className="sm:col-span-2">
          <FormField
            id="notes"
            label="Observações"
            error={errors.notes}
            hint={`Opcional. ${values.notes.length}/${NOTES_MAX} caracteres`}
          >
            <textarea
              id="notes"
              rows={3}
              maxLength={NOTES_MAX}
              value={values.notes}
              onChange={handleChange("notes")}
              aria-invalid={Boolean(errors.notes)}
              aria-describedby={describedBy("notes", true)}
              className={inputClass(Boolean(errors.notes))}
            />
          </FormField>
        </div>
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
          disabled={submitting || scheduledVisits.length === 0 || resultsState.loading}
          className="rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-300 disabled:opacity-60"
        >
          {submitting ? "Salvando..." : "Registrar resultado"}
        </button>
      </div>
    </form>
  );
}