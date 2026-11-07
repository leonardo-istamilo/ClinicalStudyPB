import { useState } from "react";
import type { ChangeEvent, SubmitEvent } from "react";
import { Link } from "react-router-dom";
import { FeedbackMessage } from "../../../../shared/components/FeedbackMessage";
import {
  ACTIVITY_DESCRIPTION_MAX,
  ACTIVITY_NAME_MAX,
  validateActivityForm,
} from "../validation/activityValidation";
import type {
  ActivityFormErrors,
  ActivityFormField,
  ActivityFormValues,
} from "../validation/activityValidation";
import { FormField } from "./FormField";
import { inputClass } from "./FormStyles";

type ActivityFormProps = {
  initialValues: ActivityFormValues;
  submitLabel: string;
  cancelTo: string;
  submitting: boolean;
  requestError: string | null;
  onSubmit: (values: ActivityFormValues) => void | Promise<void>;
};

const fieldOrder: ActivityFormField[] = ["name", "order", "description"];

export function ActivityForm({
  initialValues,
  submitLabel,
  cancelTo,
  submitting,
  requestError,
  onSubmit,
}: ActivityFormProps) {
  const [values, setValues] = useState<ActivityFormValues>(initialValues);
  const [errors, setErrors] = useState<ActivityFormErrors>({});

  function handleChange(field: ActivityFormField) {
    return (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setValues((current) => ({ ...current, [field]: event.target.value }));
      setErrors((current) => ({ ...current, [field]: undefined }));
    };
  }

  function describedBy(field: ActivityFormField, hasHint = false) {
    if (errors[field]) return `${field}-error`;
    return hasHint ? `${field}-hint` : undefined;
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validateActivityForm(values);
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
          <FormField id="name" label="Nome da atividade" required error={errors.name}>
            <input
              id="name"
              type="text"
              maxLength={ACTIVITY_NAME_MAX}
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
          hint="Opcional. Em branco, a atividade vai para o fim da lista da visita (na edição, mantém a ordem atual)."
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

        <div className="sm:col-span-2">
          <FormField
            id="description"
            label="Descrição"
            error={errors.description}
            hint={`Opcional. ${values.description.length}/${ACTIVITY_DESCRIPTION_MAX} caracteres`}
          >
            <textarea
              id="description"
              rows={3}
              maxLength={ACTIVITY_DESCRIPTION_MAX}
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