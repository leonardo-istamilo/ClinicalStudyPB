// RF06: visitas previstas de um estudo e as atividades de cada visita.
// Formato provisório: ainda não há contrato de backend. Alinhar na task de integração.
export type VisitActivity = {
  id: string;
  visitId: string;
  name: string;
  description: string; // vazio quando não informada
  order: number;
  studyId?: string;
  createdAt?: string;
};

export type PlannedVisit = {
  id: string;
  studyId: string;
  name: string;
  order: number;
  day: number; // dias após a inclusão do participante (0 = dia da inclusão)
  description: string; // vazio quando não informada
  windowBeforeDays: number; // tolerância antes do dia previsto
  windowAfterDays: number; // tolerância depois do dia previsto
  createdAt?: string;
  activities: VisitActivity[];
};

export type VisitInput = {
  name: string;
  day: number;
  description: string;
  order?: number;
  windowBeforeDays: number;
  windowAfterDays: number;
};

// A ordem é opcional: sem ela, a atividade vai para o fim da lista da visita.
export type ActivityInput = {
  name: string;
  description: string;
  order?: number;
};

export function formatVisitDay(day: number): string {
  return day === 0 ? "Dia 0 · visita inicial" : `Dia ${day}`;
}

export function formatVisitWindow(before: number, after: number): string | null {
  if (before === 0 && after === 0) return null;
  return `Janela: ${before} dia(s) antes · ${after} dia(s) depois`;
}