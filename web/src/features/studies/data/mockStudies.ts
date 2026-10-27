import type { Study } from "../types";

// Dados fictícios usados somente na sessão demonstrativa (DEV).
// Com login real, a fonte dos estudos é a API.
const carlos = { id: "demo-pesquisador", name: "Carlos Almeida" };
const helena = { id: "demo-pesquisador-2", name: "Helena Costa" };
const rafael = { id: "demo-pesquisador-3", name: "Rafael Lima" };
 
export const mockStudies: Study[] = [
  {
    id: "demo-1",
    title: "Eficácia de novo anti-hipertensivo em adultos",
    objective: "Avaliar a redução da pressão arterial após 12 semanas de uso.",
    responsible: carlos,
    startDate: "2026-03-02",
    endDate: "2027-03-01",
    participantLimit: 120,
    status: "EXECUCAO",
  },
  {
    id: "demo-2",
    title: "Segurança de vacina inativada em idosos",
    objective: "Monitorar eventos adversos em participantes acima de 60 anos.",
    responsible: carlos,
    startDate: "2026-09-14",
    endDate: "2027-09-13",
    participantLimit: 400,
    status: "RECRUTAMENTO",
  },
  {
    id: "demo-3",
    title: "Suplementação de vitamina D e saúde óssea",
    objective: "Acompanhar a densidade óssea ao longo de 12 meses.",
    responsible: helena,
    startDate: "2025-02-10",
    endDate: "2026-02-09",
    participantLimit: 80,
    status: "ENCERRADO",
  },
  {
    id: "demo-4",
    title: "Terapia digital para controle de diabetes tipo 2",
    objective: "Verificar o impacto de um aplicativo de apoio no controle glicêmico.",
    responsible: rafael,
    startDate: "2026-11-03",
    endDate: "2027-05-02",
    participantLimit: 60,
    status: "PLANEJAMENTO",
  },
  {
    id: "demo-5",
    title: "Fisioterapia precoce após cirurgia de joelho",
    objective: "Comparar a recuperação funcional com e sem início precoce da fisioterapia.",
    responsible: helena,
    startDate: "2026-10-05",
    endDate: "2027-04-04",
    participantLimit: 90,
    status: "RECRUTAMENTO",
  },
];