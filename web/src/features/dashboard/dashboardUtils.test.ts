import { describe, expect, it } from "vitest";
import { buildDemoIndicators } from "./data/demoIndicators";
import { barWidth, formatRate, humanizeStatus, isEmptyIndicators } from "./dashboardUtils";
import type { StudyIndicators } from "./types";

const empty: StudyIndicators = {
  studyId: "s1",
  generatedAt: "2026-12-10T12:00:00Z",
  candidates: { total: 0, byStatus: { CADASTRADO: 0 } },
  participants: { limit: 40, totalIncluded: 0, active: 0, withdrawn: 0, remainingSlots: 40, occupancyRate: 0 },
  visits: {
    total: 0, scheduled: 0, completed: 0, absent: 0, cancelled: 0, attendanceRate: 0,
    byStatus: { AGENDADA: 0, REALIZADA: 0, AUSENTE: 0, CANCELADA: 0 },
  },
};

describe("formatRate", () => {
  it("formata o percentual no padrão brasileiro, com no máximo uma casa", () => {
    expect(formatRate(85)).toBe("85%");
    expect(formatRate(0)).toBe("0%");
    expect(formatRate(83.33)).toBe("83,3%");
    expect(formatRate(100)).toBe("100%");
  });
});

describe("barWidth", () => {
  it("calcula a largura proporcional entre 0 e 100", () => {
    expect(barWidth(1, 4)).toBe(25);
    expect(barWidth(4, 4)).toBe(100);
    expect(barWidth(5, 4)).toBe(100);
  });

  it("deixa a barra vazia sem base de cálculo ou sem valor", () => {
    expect(barWidth(3, 0)).toBe(0);
    expect(barWidth(0, 10)).toBe(0);
    expect(barWidth(-1, 10)).toBe(0);
  });
});

describe("humanizeStatus", () => {
  it("transforma o nome do enum em um rótulo legível", () => {
    expect(humanizeStatus("CADASTRADO")).toBe("Cadastrado");
    expect(humanizeStatus("EM_ANALISE")).toBe("Em analise");
  });
});

describe("isEmptyIndicators", () => {
  it("reconhece um estudo sem registros", () => {
    expect(isEmptyIndicators(empty)).toBe(true);
  });

  it("não considera vazio um estudo com candidatos, inclusões ou visitas", () => {
    expect(isEmptyIndicators({ ...empty, candidates: { ...empty.candidates, total: 1 } })).toBe(false);
    expect(isEmptyIndicators({ ...empty, participants: { ...empty.participants, totalIncluded: 1 } })).toBe(false);
    expect(isEmptyIndicators({ ...empty, visits: { ...empty.visits, total: 1 } })).toBe(false);
  });
});

describe("buildDemoIndicators", () => {
  const demo = buildDemoIndicators("s1", 120, "2026-12-10T12:00:00Z");

  it("tem números coerentes entre si", () => {
    const { candidates, participants, visits } = demo;
    expect(Object.values(candidates.byStatus).reduce((sum, value) => sum + value, 0)).toBe(candidates.total);
    expect(participants.active + participants.withdrawn).toBe(participants.totalIncluded);
    expect(participants.limit).toBe(120);
    expect(participants.remainingSlots).toBe(participants.limit - participants.totalIncluded);
    expect(participants.occupancyRate).toBe(100 * participants.totalIncluded / participants.limit);
    expect(visits.scheduled + visits.completed + visits.absent + visits.cancelled).toBe(visits.total);
    expect(visits.byStatus.REALIZADA).toBe(visits.completed);
    expect(visits.byStatus.AGENDADA).toBe(visits.scheduled);
  });

  it("identifica o estudo e a data de geração pedidos", () => {
    expect(demo.studyId).toBe("s1");
    expect(demo.generatedAt).toBe("2026-12-10T12:00:00Z");
  });
});
