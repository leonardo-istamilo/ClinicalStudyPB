import { useState } from "react";
import type { ChangeEvent, SubmitEvent } from "react";
import { Link } from "react-router-dom";
import { FeedbackMessage } from "../../../../shared/components/FeedbackMessage";
import {
  VISIT_DESCRIPTION_MAX,
  VISIT_NAME_MAX,
  validateVisitForm,
} from "../validation/VisitValidation";

import type {
  VisitFormErrors,
  VisitFormField,
  VisitFormValues,
} from "../validation/VisitValidation";

import { FormField } from "./FormField";
import { inputClass } from "./FormStyles";

type VisitFormProps = {
  initialValues: VisitFormValues;
  submitLabel: string;
  cancelTo: string;
  submitting: boolean;
  requestError: string | null;
  onSubmit: (values: VisitFormValues) => void | Promise<void>;
};

const fieldOrder: VisitFormField[] = [
  "name",
  "order",
  "day",
  "windowBeforeDays",
  "windowAfterDays",
  "description",
];

export function VisitForm({
  initialValues,
  submitLabel,
  cancelTo,
  submitting,
  requestError,
  onSubmit,
}: VisitFormProps) {
  const [values, setValues] = useState<VisitFormValues>(initialValues);
  const [errors, setErrors] = useState<VisitFormErrors>({});

  function handleChange(field: VisitFormField) {
    return (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setValues((current) => ({ ...current, [field]: event.target.value }));
      setErrors((current) => ({ ...current, [field]: undefined }));
    };
  }

  function describedBy(field: VisitFormField, hasHint = false) {
    if (errors[field]) return `${field}-error`;
    return hasHint ? `${field}-hint` : undefined;
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validateVisitForm(values);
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
          <FormField id="name" label="Nome da visita" required error={errors.name}>
            <input
              id="name"
              type="text"
              maxLength={VISIT_NAME_MAX}
              value={values.name}
              onChange={handleChange("name")}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={describedBy("name")}
              className={inputClass(Boolean(errors.name))}
            />
          </FormField>
        </div>

        <FormField
          id="order"
          label="Ordem"
          error={errors.order}
          hint="Opcional. Posição da visita no protocolo; em branco, vai para o fim (na edição, mantém a atual)."
        >
          <input
            id="order"
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            value={values.order}
            onChange={handleChange("order")}
            aria-invalid={Boolean(errors.order)}
            aria-describedby={describedBy("order", true)}
            className={inputClass(Boolean(errors.order))}
          />
        </FormField>

        <FormField
          id="day"
          label="Dia previsto"
          required
          error={errors.day}
          hint="Dias após o início do acompanhamento. Use 0 para a visita inicial."
        >
          <input
            id="day"
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            value={values.day}
            onChange={handleChange("day")}
            aria-invalid={Boolean(errors.day)}
            aria-describedby={describedBy("day", true)}
            className={inputClass(Boolean(errors.day))}
          />
        </FormField>
 
        <FormField
          id="windowBeforeDays"
          label="Tolerância antes (dias)"
          error={errors.windowBeforeDays}
          hint="Opcional. Em branco, vale 0."
        >
          <input
            id="windowBeforeDays"
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            value={values.windowBeforeDays}
            onChange={handleChange("windowBeforeDays")}
            aria-invalid={Boolean(errors.windowBeforeDays)}
            aria-describedby={describedBy("windowBeforeDays", true)}
            className={inputClass(Boolean(errors.windowBeforeDays))}
          />
        </FormField>
 
        <FormField
          id="windowAfterDays"
          label="Tolerância depois (dias)"
          error={errors.windowAfterDays}
          hint="Opcional. Em branco, vale 0."
        >
          <input
            id="windowAfterDays"
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            value={values.windowAfterDays}
            onChange={handleChange("windowAfterDays")}
            aria-invalid={Boolean(errors.windowAfterDays)}
            aria-describedby={describedBy("windowAfterDays", true)}
            className={inputClass(Boolean(errors.windowAfterDays))}
          />
        </FormField>
 
        <div className="sm:col-span-2">
          <FormField
            id="description"
            label="Descrição"
            error={errors.description}
            hint={`Opcional. ${values.description.length}/${VISIT_DESCRIPTION_MAX} caracteres`}
          >
            <textarea
              id="description"
              rows={3}
              maxLength={VISIT_DESCRIPTION_MAX}
              value={values.description}
              onChange={handleChange("description")}
              aria-invalid={Boolean(errors.description)}
              aria-describedby={describedBy("description", true)}
              className={inputClass(Boolean(errors.description))}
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
          disabled={submitting}
          className="rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-300 disabled:opacity-60"
        >
          {submitting ? "Salvando..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
 