import { createContext, useContext } from "react";
import type { ResponsibleOption, Study, StudyRequest, StudyStatus } from "../types";

export type StudiesStore = {
  studies: Study[];
  loading: boolean;
  error: string | null;
  page: number;
  totalElements: number;
  totalPages: number;
  setPage: (page: number) => void;
  refreshStudies: () => Promise<void>;
  findStudyById: (id: string) => Promise<Study | undefined>;
  getResponsibleOptions: () => Promise<ResponsibleOption[]>;
  createStudy: (input: StudyRequest) => Promise<void>;
  updateStudy: (id: string, input: StudyRequest) => Promise<void>;
  changeStudyStatus: (id: string, target: StudyStatus) => Promise<void>;
};

export const StudiesContext = createContext<StudiesStore | null>(null);

export function useStudies(): StudiesStore {
  const context = useContext(StudiesContext);
  if (!context) {
    throw new Error("useStudies precisa estar dentro de StudiesProvider.");
  }
  return context;
}