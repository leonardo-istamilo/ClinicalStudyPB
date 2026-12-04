import { describe, expect, it } from "vitest";
import { buildDemoReport } from "./data/demoReport";
import { formatPercent, isEmptyReport } from "./reportUtils";
import type { StudyRecruitmentReport } from "./types";

const empty: StudyRecruitmentReport = {
  studyId: "s1",
  generatedAt: "2026-12-10T12:00:00Z",
  recruitment: {
    candidates: 0, eligible: 0, ineligible: 0, pendingEligibility: 0,
    consented: 0, included: 0, withdrawn: 0, activeParticipants: 0,
  },
  followUp: {
    plannedVisits: 0, scheduledVisits: 0, completedVisits: 0,
    absentVisits: 0, cancelledVisits: 0, pendingVisits: 0,
  },
  visitsByProtocol: [],
  visitsByStatus: { AGENDADA: 0, REALIZADA: 0, AUSENTE: 0, CANCELADA: 0 },
};

describe("formatPercent", () => {
  it("calcula o percentual sobre o total", () => {
    expect(formatPercent(1, 2)).toBe("50%");
    expect(formatPercent(0, 10)).toBe("0%");
    expect(formatPercent(10, 10)).toBe("100%");
  });

  it("usa vírgula decimal e uma casa", () => {
    expect(formatPercent(1, 3)).toBe("33,3%");
  });

  it("devolve traço quando não há total", () => {
    expect(formatPercent(0, 0)).toBe("—");
    expect(formatPercent(5, 0)).toBe("—");
  });
});

describe("isEmptyReport", () => {
  it("reconhece um estudo sem registros", () => {
    expect(isEmptyReport(empty)).toBe(true);
  });

  it("não considera vazio um estudo com candidatos, inclusões ou visitas", () => {
    expect(isEmptyReport({ ...empty, recruitment: { ...empty.recruitment, candidates: 1 } })).toBe(false);
    expect(isEmptyReport({ ...empty, recruitment: { ...empty.recruitment, included: 1 } })).toBe(false);
    expect(isEmptyReport({ ...empty, followUp: { ...empty.followUp, plannedVisits: 1 } })).toBe(false);
    expect(isEmptyReport({ ...empty, followUp: { ...empty.followUp, scheduledVisits: 1 } })).toBe(false);
  });
});

describe("buildDemoReport", () => {
  const report = buildDemoReport("s1");

  it("tem números coerentes entre si", () => {
    const r = report.recruitment;
    expect(r.eligible + r.ineligible + r.pendingEligibility).toBe(r.candidates);
    expect(r.withdrawn + r.activeParticipants).toBe(r.included);
    const f = report.followUp;
    expect(f.completedVisits + f.absentVisits + f.cancelledVisits + f.pendingVisits).toBe(f.scheduledVisits);
    expect(f.plannedVisits).toBe(report.visitsByProtocol.length);
  });

  it("os resumos por etapa somam o acompanhamento", () => {
    const sum = (pick: (v: (typeof report.visitsByProtocol)[number]) => number) =>
      report.visitsByProtocol.reduce((total, visit) => total + pick(visit), 0);
    expect(sum((v) => v.scheduled)).toBe(report.followUp.scheduledVisits);
    expect(sum((v) => v.completed)).toBe(report.followUp.completedVisits);
    expect(report.visitsByStatus.REALIZADA).toBe(report.followUp.completedVisits);
  });

  it("identifica o estudo pedido", () => {
    expect(report.studyId).toBe("s1");
  });
});