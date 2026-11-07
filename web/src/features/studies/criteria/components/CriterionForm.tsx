import { useState } from "react";
import type { ChangeEvent, ReactNode, SubmitEvent } from "react";
import { Link } from "react-router-dom";
import { FeedbackMessage } from "../../../../shared/components/FeedbackMessage";
import { criterionTypeLabels } from "../types";
import type { CriterionType } from "../types";
import {
  DESCRIPTION_MAX,
  validateCriterionForm,
} from "../validation/CriterionValidation";
import type {
  CriterionFormErrors,
  CriterionFormField,
  CriterionFormValues,
} from "../validation/CriterionValidation";

type CriterionFormProps = {
  initialValues: CriterionFormValues;
  submitLabel: string;
  cancelTo: string;
  submitting: boolean;
  requestError: string | null;
  onSubmit: (values: CriterionFormValues) => void | Promise<void>;
};

type FieldElement = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

const fieldOrder: CriterionFormField[] = ["type", "description", "order"];
const typeOptions = Object.keys(criterionTypeLabels) as CriterionType[];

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
  id: CriterionFormField;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold text-slate-700">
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

export function CriterionForm({
  initialValues,
  submitLabel,
  cancelTo,
  submitting,
  requestError,
  onSubmit,
}: CriterionFormProps) {
  const [values, setValues] = useState<CriterionFormValues>(initialValues);
  const [errors, setErrors] = useState<CriterionFormErrors>({});

  function handleChange(field: CriterionFormField) {
    return (event: ChangeEvent<FieldElement>) => {
      setValues((current) => ({ ...current, [field]: event.target.value }));
      setErrors((current) => ({ ...current, [field]: undefined }));
    };
  }

  function describedBy(field: CriterionFormField, hasHint = false) {
    if (errors[field]) return `${field}-error`;
    return hasHint ? `${field}-hint` : undefined;
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validateCriterionForm(values);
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
        <Field id="type" label="Tipo" error={errors.type}>
          <select
            id="type"
            value={values.type}
            onChange={handleChange("type")}
            aria-invalid={Boolean(errors.type)}
            aria-describedby={describedBy("type")}
            className={inputClass(Boolean(errors.type))}
          >
            <option value="">Selecione o tipo</option>
            {typeOptions.map((type) => (
              <option key={type} value={type}>
                {criterionTypeLabels[type]}
              </option>
            ))}
          </select>
        </Field>

        <Field
          id="order"
          label="Ordem"
          error={errors.order}
          hint="Opcional. Em branco, o critério vai para o fim do grupo (na edição, mantém a ordem atual)."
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
        </Field>

        <div className="sm:col-span-2">
          <Field
            id="description"
            label="Descrição"
            required
            error={errors.description}
            hint={`${values.description.length}/${DESCRIPTION_MAX} caracteres`}
          >
            <textarea
              id="description"
              rows={4}
              maxLength={DESCRIPTION_MAX}
              value={values.description}
              onChange={handleChange("description")}
              aria-invalid={Boolean(errors.description)}
              aria-describedby={describedBy("description", true)}
              className={inputClass(Boolean(errors.description))}
            />
          </Field>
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