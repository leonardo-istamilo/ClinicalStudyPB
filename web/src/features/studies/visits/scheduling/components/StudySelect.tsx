import type { ChangeEvent } from "react";
import { FormField } from "../../components/FormField";
import { inputClass } from "../../components/FormStyles";

export type StudyOption = { id: string; title: string };

type StudySelectProps = {
  studies: StudyOption[];
  value: string;
  onChange: (studyId: string) => void;
  hint?: string;
};

/** Seleção do estudo: participantes e visitas do formulário dependem dele. */
export function StudySelect({ studies, value, onChange, hint }: StudySelectProps) {
  return (
    <FormField id="studyId" label="Estudo" required hint={hint}>
      <select
        id="studyId"
        value={value}
        onChange={(event: ChangeEvent<HTMLSelectElement>) => onChange(event.target.value)}
        aria-describedby={hint ? "studyId-hint" : undefined}
        className={inputClass(false)}
      >
        {studies.map((study) => (
          <option key={study.id} value={study.id}>
            {study.title}
          </option>
        ))}
      </select>
    </FormField>
  );
}
