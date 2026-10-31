// Registro somente em memoria para a Task #3629.
// Nao equivale a consentimento legal, assinatura ou persistencia em banco.
export type SimulatedConsent = {
  candidateId: string;
  studyId: string;
  recordedAt: string;
  recordedById: string;
  observations: string;
  kind: "SIMULATED";
};
