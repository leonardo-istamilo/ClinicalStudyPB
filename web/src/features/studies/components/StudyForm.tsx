import { useState } from "react";
import type { ChangeEvent, FormEvent, ReactNode } from "react";
import { Link } from "react-router-dom";
import { FeedbackMessage } from "../../../shared/components/FeedbackMessage";
import {
  OBJECTIVE_MAX,
  RESEARCHER_MAX,
  TITLE_MAX,
  validateStudyForm,
} from "../validation/StudyValidation";
import type {
  StudyFormErrors,
  StudyFormField,
  StudyFormValues,
} from "../validation/StudyValidation";
 
type StudyFormProps = {
  initialValues: StudyFormValues;
  submitLabel: string;
  cancelTo: string;
  onSubmit: (values: StudyFormValues) => void;
};
 
const fieldOrder: StudyFormField[] = [
  "title",
  "objective",
  "researcher",
  "startDate",
  "endDate",
  "maxParticipants",
];
 
function inputClass(hasError: boolean): string {
  const base =
    "w-full rounded-lg border bg-white px-3 py-2.5 text-sm outline-none focus:ring-2";
  return hasError
    ? `${base} border-red-500 focus:border-red-600 focus:ring-red-100`
    : `${base} border-slate-300 focus:border-teal-700 focus:ring-teal-100`;
}
 
function Field({
  id,
  label,
  error,
  hint,
  required,
  children,
}: {
  id: StudyFormField;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1 block text-sm font-semibold text-slate-700"
      >
        {label}
        {required && <span className="text-red-600"> *</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-slate-500">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1 text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
 
export function StudyForm({
  initialValues,
  submitLabel,
  cancelTo,
  onSubmit,
}: StudyFormProps) {
  const [values, setValues] = useState<StudyFormValues>(initialValues);
  const [errors, setErrors] = useState<StudyFormErrors>({});
 
  function handleChange(field: StudyFormField) {
    return (
      event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => {
      setValues((current) => ({ ...current, [field]: event.target.value }));
      // Limpa o erro do campo assim que a pessoa volta a editá-lo.
      setErrors((current) => ({ ...current, [field]: undefined }));
    };
  }
 
  function describedBy(field: StudyFormField, hasHint = false) {
    if (errors[field]) return `${field}-error`;
    return hasHint ? `${field}-hint` : undefined;
  }
 
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validateStudyForm(values);
    setErrors(found);
 
    const firstInvalid = fieldOrder.find((field) => found[field]);
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus();
      return;
    }
    onSubmit(values);
  }
 
  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
    >
      <p className="text-xs text-slate-500">
        Campos marcados com <span className="text-red-600">*</span> são
        obrigatórios.
      </p>
 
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
          <Field id="title" label="Título" required error={errors.title}>
            <input
              id="title"
              type="text"
              maxLength={TITLE_MAX}
              value={values.title}
              onChange={handleChange("title")}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={describedBy("title")}
              className={inputClass(Boolean(errors.title))}
            />
          </Field>
        </div>
 
        <div className="sm:col-span-2">
          <Field
            id="objective"
            label="Objetivo"
            required
            error={errors.objective}
            hint={`${values.objective.length}/${OBJECTIVE_MAX} caracteres`}
          >
            <textarea
              id="objective"
              rows={4}
              maxLength={OBJECTIVE_MAX}
              value={values.objective}
              onChange={handleChange("objective")}
              aria-invalid={Boolean(errors.objective)}
              aria-describedby={describedBy("objective", true)}
              className={inputClass(Boolean(errors.objective))}
            />
          </Field>
        </div>
 
        <div className="sm:col-span-2">
          <Field
            id="researcher"
            label="Responsável"
            required
            error={errors.researcher}
          >
            <input
              id="researcher"
              type="text"
              maxLength={RESEARCHER_MAX}
              value={values.researcher}
              onChange={handleChange("researcher")}
              aria-invalid={Boolean(errors.researcher)}
              aria-describedby={describedBy("researcher")}
              className={inputClass(Boolean(errors.researcher))}
            />
          </Field>
        </div>
 
        <Field
          id="startDate"
          label="Data de início"
          required
          error={errors.startDate}
        >
          <input
            id="startDate"
            type="date"
            value={values.startDate}
            onChange={handleChange("startDate")}
            aria-invalid={Boolean(errors.startDate)}
            aria-describedby={describedBy("startDate")}
            className={inputClass(Boolean(errors.startDate))}
          />
        </Field>
 
        <Field
          id="endDate"
          label="Data de término"
          error={errors.endDate}
          hint="Opcional. Deixe em branco se ainda não foi definida."
        >
          <input
            id="endDate"
            type="date"
            min={values.startDate || undefined}
            value={values.endDate}
            onChange={handleChange("endDate")}
            aria-invalid={Boolean(errors.endDate)}
            aria-describedby={describedBy("endDate", true)}
            className={inputClass(Boolean(errors.endDate))}
          />
        </Field>
 
        <Field
          id="maxParticipants"
          label="Limite de participantes"
          required
          error={errors.maxParticipants}
        >
          <input
            id="maxParticipants"
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            value={values.maxParticipants}
            onChange={handleChange("maxParticipants")}
            aria-invalid={Boolean(errors.maxParticipants)}
            aria-describedby={describedBy("maxParticipants")}
            className={inputClass(Boolean(errors.maxParticipants))}
          />
        </Field>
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
          className="rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-300"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}