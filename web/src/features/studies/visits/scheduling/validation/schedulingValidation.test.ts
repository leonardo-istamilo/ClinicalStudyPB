import { describe, expect, it } from "vitest";
import type { PlannedVisit } from "../../types";
import type { ScheduledVisit } from "../types";
import {
  emptySchedulingForm,
  expectedDate,
  toScheduledAt,
  toSchedulePayload,
  validateSchedulingForm,
} from "./schedulingValidation";

const now = new Date(2026, 10, 12, 10, 0); // 12/11/2026 10:00 local

const visit: PlannedVisit = {
  id: "v1",
  studyId: "s1",
  name: "Triagem",
  order: 1,
  day: 14,
  description: "",
  windowBeforeDays: 0,
  windowAfterDays: 0,
  activities: [],
};

const valid = { participantId: "p1", plannedVisitId: "v1", date: "2026-11-20", time: "09:30" };
const context = { existing: [] as ScheduledVisit[], plannedVisits: [visit], now };

describe("RF12 / #3840 — validação do agendamento", () => {
  it("aceita dados completos, futuros e sem duplicidade", () => {
    expect(validateSchedulingForm(valid, context)).toEqual({});
  });

  it("exige participante, visita, data e horário", () => {
    const errors = validateSchedulingForm(emptySchedulingForm, context);
    expect(Object.keys(errors).sort()).toEqual(["date", "participantId", "plannedVisitId", "time"]);
  });

  it("rejeita visita que não pertence ao protocolo do estudo", () => {
    const errors = validateSchedulingForm({ ...valid, plannedVisitId: "outra" }, context);
    expect(errors.plannedVisitId).toMatch(/protocolo/);
  });

  it("rejeita data inexistente e horário malformado", () => {
    expect(validateSchedulingForm({ ...valid, date: "2026-02-31" }, context).date).toMatch(/válida/);
    expect(validateSchedulingForm({ ...valid, time: "25:00" }, context).time).toMatch(/válido/);
  });

  it("rejeita data e horário no passado", () => {
    const errors = validateSchedulingForm({ ...valid, date: "2026-11-12", time: "09:00" }, context);
    expect(errors.date).toMatch(/futuros/);
  });

  it("aceita horário ainda por vir no mesmo dia", () => {
    const errors = validateSchedulingForm({ ...valid, date: "2026-11-12", time: "15:00" }, context);
    expect(errors).toEqual({});
  });

  it("impede segundo agendamento do mesmo participante na mesma visita", () => {
    const existing: ScheduledVisit[] = [
      {
        id: "a1",
        studyId: "s1",
        includedParticipantId: "p1",
        plannedVisitId: "v1",
        scheduledAt: "2026-11-18T12:00:00.000Z",
        status: "AGENDADA",
      },
    ];
    expect(validateSchedulingForm(valid, { ...context, existing }).plannedVisitId).toMatch(/já possui/);
    // Cancelada libera o horário; outro participante também pode.
    const canceled = [{ ...existing[0], status: "CANCELADA" as const }];
    expect(validateSchedulingForm(valid, { ...context, existing: canceled })).toEqual({});
    expect(validateSchedulingForm({ ...valid, participantId: "p2" }, { ...context, existing })).toEqual({});
  });
});

describe("RF12 / #3840 — conversão de data e payload", () => {
  it("converte data/hora locais em ISO UTC", () => {
    const iso = toScheduledAt("2026-11-20", "09:30");
    expect(iso).toBe(new Date(2026, 10, 20, 9, 30).toISOString());
  });

  it("devolve null para entradas inválidas", () => {
    expect(toScheduledAt("20/11/2026", "09:30")).toBeNull();
    expect(toScheduledAt("2026-02-30", "09:30")).toBeNull();
    expect(toScheduledAt("2026-11-20", "9:30")).toBeNull();
  });

  it("monta o payload com os ids escolhidos", () => {
    expect(toSchedulePayload(valid)).toEqual({
      includedParticipantId: "p1",
      plannedVisitId: "v1",
      scheduledAt: new Date(2026, 10, 20, 9, 30).toISOString(),
    });
  });

  it("calcula a data prevista como inclusão + dia da visita", () => {
    const included = new Date(2026, 10, 1, 8, 0).toISOString();
    const result = expectedDate(included, visit);
    expect(result).toEqual(new Date(2026, 10, 15));
    expect(expectedDate("invalida", visit)).toBeNull();
  });
});
