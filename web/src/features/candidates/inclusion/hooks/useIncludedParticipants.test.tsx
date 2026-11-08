import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Candidate } from "../../types";
import { listIncludedParticipants } from "../services/IncludedParticipantsApi";
import { useIncludedParticipants } from "./useIncludedParticipants";

vi.mock("../services/IncludedParticipantsApi", () => ({
  listIncludedParticipants: vi.fn(),
}));
const list = vi.mocked(listIncludedParticipants);
const records: Candidate[] = [
  {
    id: "c1",
    studyId: "s1",
    name: "Maria",
    code: "C-1",
    studyTitle: "E1",
    status: "CADASTRADO",
    createdAt: "2026-11-08T12:00:00Z",
  },
  {
    id: "c2",
    studyId: "s1",
    name: "João",
    code: "C-2",
    studyTitle: "E1",
    status: "CADASTRADO",
    createdAt: "2026-11-08T12:00:00Z",
  },
  {
    id: "c3",
    studyId: "s2",
    name: "Ana",
    code: "C-3",
    studyTitle: "E2",
    status: "CADASTRADO",
    createdAt: "2026-11-08T12:00:00Z",
  },
];

beforeEach(() => vi.clearAllMocks());

describe("Task #3639 — consulta por estudo e estados da listagem", () => {
  it("faz somente uma requisição por estudo e cruza pelo candidateId", async () => {
    list.mockImplementation(async (_token, study) =>
      study === "s1"
        ? [
            {
              id: "inc1",
              studyId: "s1",
              candidateId: "c1",
              includedAt: "2026-11-08T18:00:00Z",
            },
          ]
        : [],
    );
    const { result } = renderHook(() =>
      useIncludedParticipants(records, "jwt", true),
    );
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(list).toHaveBeenCalledTimes(2);
    expect(result.current.lookup("s1", "c1").status).toBe("included");
    expect(result.current.lookup("s1", "c2").status).toBe("not_included");
    expect(result.current.lookup("s2", "c3").status).toBe("not_included");
    expect(result.current.includedCount).toBe(1);
  });

  it("um erro em um estudo não é confundido com ausência de inclusão", async () => {
    list.mockImplementation(async (_token, study) => {
      if (study === "s2") throw new Error("rede indisponível");
      return [];
    });
    const { result } = renderHook(() =>
      useIncludedParticipants(records, "jwt", true),
    );
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.lookup("s1", "c1").status).toBe("not_included");
    expect(result.current.lookup("s2", "c3").status).toBe("error");
    expect(result.current.errorCount).toBe(1);
  });

  it("reconsulta as inclusões após refresh", async () => {
    list.mockResolvedValue([]);
    const { result } = renderHook(() =>
      useIncludedParticipants(records.slice(0, 1), "jwt", true),
    );
    await waitFor(() =>
      expect(result.current.lookup("s1", "c1").status).toBe("not_included"),
    );
    list.mockResolvedValue([
      {
        id: "inc1",
        candidateId: "c1",
        studyId: "s1",
        includedAt: "2026-11-08T18:00:00Z",
      },
    ]);
    act(() => result.current.refresh());
    await waitFor(() =>
      expect(result.current.lookup("s1", "c1").status).toBe("included"),
    );
  });

  it("não solicita inclusões em DEV sem JWT", () => {
    const { result } = renderHook(() =>
      useIncludedParticipants(records, null, false),
    );
    expect(list).not.toHaveBeenCalled();
    expect(result.current.includedCount).toBe(0);
  });
});
