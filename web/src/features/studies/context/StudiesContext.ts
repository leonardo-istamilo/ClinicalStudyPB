import { createContext, useContext } from "react";
import type { Study } from "../types";
 
export type StudyInput = Omit<Study, "id">;
 
export type StudiesStore = {
  studies: Study[];
  createStudy: (input: StudyInput) => void;
  updateStudy: (id: number, input: StudyInput) => void;
};
 
export const StudiesContext = createContext<StudiesStore | null>(null);
 
export function useStudies(): StudiesStore {
  const context = useContext(StudiesContext);
  if (!context) {
    throw new Error("useStudies precisa estar dentro de StudiesProvider.");
  }
  return context;
}