import { describe, expect, it } from "vitest";
import { filterHistory, hasActiveFilters, isPeriodValid } from "./filterHistory";
import { emptyHistoryFilters } from "./types";
import type { HistoryEntry } from "./types";

const entries: HistoryEntry[] = [
  {
    scheduledVisitId: "v1",
    plannedVisitId: "pv1",
    visitName: "Triagem",
    scheduledAt: "2026-11-10T12:00:00Z",
    status: "REALIZADA",
    results: [
      {
        id: "r1", scheduledVisitId: "v1", visitActivityId: "a1", activityName: "Aferição de pressão",
        plannedVisitId: "pv1", resultValue: "Pressão fictícia 120/80", notes: "Sem queixas",
        recordedAt: "2026-11-10T13:00:00Z",
      },
    ],
  },
  { scheduledVisitId: "v2", plannedVisitId: "pv2", visitName: "Semana 2", scheduledAt: "2026-11-24T12:00:00Z", status: "AGENDADA", results: [] },
  { scheduledVisitId: "v3", plannedVisitId: "pv3", visitName: "Semana 4", scheduledAt: "2026-12-08T12:00:00Z", status: "AUSENTE", results: [] },
];

const ids = (list: HistoryEntry[]) => list.map((entry) => entry.scheduledVisitId);

describe("filterHistory", () => {
  it("sem filtros devolve tudo", () => {
    expect(ids(filterHistory(entries, emptyHistoryFilters))).toEqual(["v1", "v2", "v3"]);
    expect(hasActiveFilters(emptyHistoryFilters)).toBe(false);
  });

  it("filtra pela situação de comparecimento", () => {
    expect(ids(filterHistory(entries, { ...emptyHistoryFilters, status: "AUSENTE" }))).toEqual(["v3"]);
    expect(ids(filterHistory(entries, { ...emptyHistoryFilters, status: "CANCELADA" }))).toEqual([]);
  });

  it("filtra pelo período da visita, com as datas de início e fim incluídas", () => {
    expect(ids(filterHistory(entries, { ...emptyHistoryFilters, from: "2026-11-24" }))).toEqual(["v2", "v3"]);
    expect(ids(filterHistory(entries, { ...emptyHistoryFilters, to: "2026-11-24" }))).toEqual(["v1", "v2"]);
    expect(
      ids(filterHistory(entries, { ...emptyHistoryFilters, from: "2026-11-10", to: "2026-11-10" })),
    ).toEqual(["v1"]);
  });

  it("ignora um período invertido em vez de esconder todos os registros", () => {
    expect(isPeriodValid("2026-12-01", "2026-11-01")).toBe(false);
    expect(
      ids(filterHistory(entries, { ...emptyHistoryFilters, from: "2026-12-01", to: "2026-11-01" })),
    ).toEqual(["v1", "v2", "v3"]);
  });

  it("busca por visita, atividade, resultado e observações, sem diferenciar acentos nem maiúsculas", () => {
    expect(ids(filterHistory(entries, { ...emptyHistoryFilters, search: "TRIAGEM" }))).toEqual(["v1"]);
    expect(ids(filterHistory(entries, { ...emptyHistoryFilters, search: "aferiçao" }))).toEqual(["v1"]);
    expect(ids(filterHistory(entries, { ...emptyHistoryFilters, search: "120/80" }))).toEqual(["v1"]);
    expect(ids(filterHistory(entries, { ...emptyHistoryFilters, search: "queixas" }))).toEqual(["v1"]);
    expect(ids(filterHistory(entries, { ...emptyHistoryFilters, search: "inexistente" }))).toEqual([]);
  });

  it("combina os filtros", () => {
    expect(
      ids(filterHistory(entries, { ...emptyHistoryFilters, status: "REALIZADA", search: "triagem", from: "2026-11-01" })),
    ).toEqual(["v1"]);
    expect(ids(filterHistory(entries, { ...emptyHistoryFilters, status: "AGENDADA", search: "triagem" }))).toEqual([]);
  });

  it("detecta filtros ativos", () => {
    expect(hasActiveFilters({ ...emptyHistoryFilters, search: "  " })).toBe(false);
    expect(hasActiveFilters({ ...emptyHistoryFilters, status: "REALIZADA" })).toBe(true);
    expect(hasActiveFilters({ ...emptyHistoryFilters, from: "2026-11-01" })).toBe(true);
  });
});