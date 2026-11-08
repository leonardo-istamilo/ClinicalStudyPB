import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Candidate } from "../../types";
import { useCandidateConsents } from "./useCandidateConsents";
import { findCandidateConsent } from "../services/CandidateConsentApi";

vi.mock("../services/CandidateConsentApi", () => ({
  findCandidateConsent: vi.fn(),
}));
const find = vi.mocked(findCandidateConsent);
const candidates: Candidate[] = [
  {
    id: "c1",
    studyId: "s1",
    name: "Maria",
    code: "C-1",
    studyTitle: "E1",
    status: "CADASTRADO",
    createdAt: "2026-11-08T00:00:00Z",
  },
  {
    id: "c2",
    studyId: "s1",
    name: "João",
    code: "C-2",
    studyTitle: "E1",
    status: "CADASTRADO",
    createdAt: "2026-11-08T00:00:00Z",
  },
];

beforeEach(() => {
  vi.clearAllMocks();
});
describe("Task #3630 — listagem de consentimentos reais", () => {
  it("distingue registrado, ausente e erro, sem inventar ausência", async () => {
    find.mockImplementation(async (_token, _study, id) => {
      if (id === "c1")
        return {
          id: "co1",
          candidateId: "c1",
          studyId: "s1",
          decision: "ACEITO",
          acceptedAt: "2026-11-08T12:00:00Z",
          registeredById: null,
          note: null,
        };
      throw new Error("falha");
    });
    const { result } = renderHook(() =>
      useCandidateConsents(candidates, "jwt", true),
    );
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.lookup("c1").status).toBe("registered");
    expect(result.current.lookup("c2").status).toBe("error");
    expect(result.current.registeredCount).toBe(1);
    expect(result.current.errorCount).toBe(1);
  });
  it("não consulta a API em modo DEV", () => {
    const { result } = renderHook(() =>
      useCandidateConsents(candidates, null, false),
    );
    expect(find).not.toHaveBeenCalled();
    expect(result.current.loading).toBe(false);
  });
  it("classifica GET sem registro como ausência e não como falha", async () => {
    find.mockResolvedValue(null);
    const { result } = renderHook(() =>
      useCandidateConsents(candidates, "jwt", true),
    );
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.lookup("c1").status).toBe("none");
  });
});
