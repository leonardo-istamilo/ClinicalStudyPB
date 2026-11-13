import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import type { PlannedVisit } from "../../types";
import type { SchedulableParticipant } from "../types";
import { SchedulingForm } from "./SchedulingForm";

const participants: SchedulableParticipant[] = [
  { id: "p1", candidateId: "c1", name: "Maria Fictícia", code: "CAND-001", includedAt: "2026-11-01T12:00:00.000Z" },
];
const visits: PlannedVisit[] = [
  { id: "v1", studyId: "s1", name: "Triagem", order: 1, day: 0, description: "", windowBeforeDays: 0, windowAfterDays: 0, activities: [] },
  { id: "v2", studyId: "s1", name: "Acompanhamento", order: 2, day: 14, description: "", windowBeforeDays: 1, windowAfterDays: 2, activities: [] },
];

function setup() {
  const onSubmit = vi.fn();
  const onStudyChange = vi.fn();
  render(
    <MemoryRouter>
      <SchedulingForm
        studies={[{ id: "s1", title: "Estudo A" }, { id: "s2", title: "Estudo B" }]}
        studyId="s1"
        onStudyChange={onStudyChange}
        participants={participants}
        plannedVisits={visits}
        existing={[]}
        cancelTo="/studies/s1/scheduling"
        submitting={false}
        requestError={null}
        onSubmit={onSubmit}
      />
    </MemoryRouter>,
  );
  return { onSubmit, onStudyChange, user: userEvent.setup() };
}

describe("SchedulingForm (RF12 / #3840)", () => {
  it("permite selecionar o estudo", async () => {
    const { onStudyChange, user } = setup();
    const select = screen.getByLabelText(/Estudo/);
    expect(select).toHaveValue("s1");
    await user.selectOptions(select, "s2");
    expect(onStudyChange).toHaveBeenCalledWith("s2");
  });

  it("bloqueia envio vazio e foca o primeiro campo inválido", async () => {
    const { onSubmit, user } = setup();
    await user.click(screen.getByRole("button", { name: "Agendar visita" }));
    const participant = screen.getByLabelText(/Participante/);
    expect(participant).toHaveFocus();
    expect(participant).toHaveAttribute("aria-invalid", "true");
    expect(participant).toHaveAttribute("aria-describedby", "participantId-error");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("mostra a data prevista pelo protocolo ao escolher participante e visita", async () => {
    const { user } = setup();
    await user.selectOptions(screen.getByLabelText(/Participante/), "p1");
    await user.selectOptions(screen.getByLabelText(/Visita/), "v2");
    expect(screen.getByText(/Previsto pelo protocolo: 15\/11\/2026/)).toBeInTheDocument();
  });

  it("envia os valores escolhidos quando o formulário é válido", async () => {
    const { onSubmit, user } = setup();
    await user.selectOptions(screen.getByLabelText(/Participante/), "p1");
    await user.selectOptions(screen.getByLabelText(/Visita/), "v1");
    await user.type(screen.getByLabelText(/Data/), "2099-01-10");
    await user.type(screen.getByLabelText(/Horário/), "09:30");
    await user.click(screen.getByRole("button", { name: "Agendar visita" }));
    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({
      participantId: "p1",
      plannedVisitId: "v1",
      date: "2099-01-10",
      time: "09:30",
    });
  });

  it("recusa data passada com mensagem associada ao campo", async () => {
    const { onSubmit, user } = setup();
    await user.selectOptions(screen.getByLabelText(/Participante/), "p1");
    await user.selectOptions(screen.getByLabelText(/Visita/), "v1");
    await user.type(screen.getByLabelText(/Data/), "2020-01-10");
    await user.type(screen.getByLabelText(/Horário/), "09:30");
    await user.click(screen.getByRole("button", { name: "Agendar visita" }));
    expect(screen.getByLabelText(/Data/)).toHaveAttribute("aria-invalid", "true");
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
