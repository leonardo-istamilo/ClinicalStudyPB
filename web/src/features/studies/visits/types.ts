// RF06: visitas previstas de um estudo e as atividades de cada visita.
// Formato provisório: ainda não há contrato de backend. Alinhar na task de integração.
export type VisitActivity = {
  id: string;
  visitId: string;
  name: string;
  description: string; // vazio quando não informada
  order: number;
};

export type PlannedVisit = {
  id: string;
  studyId: string;
  name: string;
  day: number; // dias após a inclusão do participante (0 = dia da inclusão)
  description: string; // vazio quando não informada
  activities: VisitActivity[];
};

export type VisitInput = {
  name: string;
  day: number;
  description: string;
};

// A ordem é opcional: sem ela, a atividade vai para o fim da lista da visita.
export type ActivityInput = {
  name: string;
  description: string;
  order?: number;
};

export function formatVisitDay(day: number): string {
  return day === 0 ? "Dia 0 · inclusão" : `Dia ${day}`;
}