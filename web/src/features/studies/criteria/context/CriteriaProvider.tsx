import { useCallback, useState, type ReactNode } from "react";
import { seedCriteria } from "../data/DemoCriteria";
import type { Criterion, CriterionInput } from "../types";
import { CriteriaContext } from "./CriteriaContext";

// Estado em memória por estudo: nada é salvo no navegador ou enviado a uma API.
// A task de integração com a API substitui este provider pelas chamadas ao backend
// (GET/POST /api/studies/{studyId}/criteria e PUT .../{criterionId}).
export function CriteriaProvider({ children }: { children: ReactNode }) {
  const [byStudy, setByStudy] = useState<Record<string, Criterion[]>>({});

  const getCriteria = useCallback(
    (studyId: string) => byStudy[studyId] ?? seedCriteria(studyId),
    [byStudy],
  );

  const createCriterion = useCallback(async (studyId: string, input: CriterionInput) => {
    setByStudy((current) => {
      const base = current[studyId] ?? seedCriteria(studyId);
      const created: Criterion = {
        id: `${studyId}-crit-${crypto.randomUUID()}`,
        studyId,
        type: input.type,
        description: input.description,
        order: input.order,
      };
      return { ...current, [studyId]: [...base, created] };
    });
  }, []);

  const updateCriterion = useCallback(
    async (studyId: string, criterionId: string, input: CriterionInput) => {
      setByStudy((current) => {
        const base = current[studyId] ?? seedCriteria(studyId);
        return {
          ...current,
          [studyId]: base.map((criterion) =>
            criterion.id === criterionId ? { ...criterion, ...input } : criterion,
          ),
        };
      });
    },
    [],
  );

  return (
    <CriteriaContext.Provider value={{ getCriteria, createCriterion, updateCriterion }}>
      {children}
    </CriteriaContext.Provider>
  );
}