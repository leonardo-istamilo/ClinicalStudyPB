import { useState, type ReactNode } from "react";
import { mockStudies } from "../data/mockStudies";
import type { Study } from "../types";
import { StudiesContext, type StudyInput } from "./StudiesContext";
 
export function StudiesProvider({ children }: { children: ReactNode }) {
  // Cópias em memória: nada é salvo no navegador ou enviado a uma API.
  // A Task #3309 substitui este estado pela integração com o backend.
  const [studies, setStudies] = useState<Study[]>(() =>
    mockStudies.map((study) => ({ ...study })),
  );
 
  function createStudy(input: StudyInput) {
    setStudies((current) => {
      const nextId = Math.max(0, ...current.map((study) => study.id)) + 1;
      return [...current, { id: nextId, ...input }];
    });
  }
 
  function updateStudy(id: number, input: StudyInput) {
    setStudies((current) =>
      current.map((study) =>
        study.id === id ? { ...study, ...input } : study,
      ),
    );
  }
 
  return (
    <StudiesContext.Provider value={{ studies, createStudy, updateStudy }}>
      {children}
    </StudiesContext.Provider>
  );
}
 