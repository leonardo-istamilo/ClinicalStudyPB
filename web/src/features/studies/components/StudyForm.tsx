import { useState } from "react";
import type { ChangeEvent, ReactNode, SubmitEvent } from "react";
import { Link } from "react-router-dom";
import { FeedbackMessage } from "../../../shared/components/FeedbackMessage";
import type { ResponsibleOption } from "../types";
import {
  OBJECTIVE_MAX,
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
  responsibleOptions: ResponsibleOption[];
  optionsLoading: boolean;
  submitting: boolean;
  requestError: string | null;
  onSubmit: (values: StudyFormValues) => void | Promise<void>;
};
 
type FieldElement = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

const fieldOrder: StudyFormField[] = [
  "title",
  "objective",
  "startDate",
  "endDate",
  "participantLimit",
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
  responsibleOptions,
  optionsLoading,
  submitting,
  requestError,
  onSubmit,
}: StudyFormProps) {
  const [values, setValues] = useState<StudyFormValues>(initialValues);
  const [errors, setErrors] = useState<StudyFormErrors>({});
 
  function handleChange(field: StudyFormField) {
    return (
      event: ChangeEvent<FieldElement>,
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
 
  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validateStudyForm(values);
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
        Campos marcados com <span className="text-red-600">*</span> são
        obrigatórios.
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
            id="responsibleId"
            label="Responsável"
            required
            error={errors.responsibleId}
            hint="Somente usuários com perfil Pesquisador e ativos podem ser responsáveis."
          >
            <select
              id="responsibleId"
              value={values.responsibleId}
              onChange={handleChange("responsibleId")}
              aria-invalid={Boolean(errors.responsibleId)}
              aria-describedby={describedBy("responsibleId", true)}
              className={inputClass(Boolean(errors.responsibleId))}
            >
              <option value="">
                {optionsLoading ? "Carregando responsáveis..." : "Selecione um responsável"}
              </option>
              {responsibleOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.name}
                </option>
              ))}
            </select>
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
        >
          <input
            id="endDate"
            type="date"
            min={values.startDate || undefined}
            value={values.endDate}
            onChange={handleChange("endDate")}
            aria-invalid={Boolean(errors.endDate)}
            aria-describedby={describedBy("endDate")}
            className={inputClass(Boolean(errors.endDate))}
          />
        </Field>
 
        <Field
          id="participantLimit"
          label="Limite de participantes"
          required
          error={errors.participantLimit}
        >
          <input
            id="participantLimit"
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            value={values.participantLimit}
            onChange={handleChange("participantLimit")}
            aria-invalid={Boolean(errors.participantLimit)}
            aria-describedby={describedBy("participantLimit")}
            className={inputClass(Boolean(errors.participantLimit))}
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
          disabled={submitting}
          className="rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-300"
        >
          {submitting ? "Salvando..." : submitLabel}
        </button>
      </div>
    </form>
  );
}