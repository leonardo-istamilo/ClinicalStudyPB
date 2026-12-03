
import type { Study } from '../types/study';

export const mockStudies: Study[] = [
  {
    participantId: 'b6b52147-b42d-4c93-bceb-a932588c8f73',
    studyId: '2a68fd39-4118-4daf-a846-563582b08727',
    title: 'Estudo Clínico de Diabetes',
    objective: 'Avaliar o acompanhamento de participantes com diabetes.',
    studyStatus: 'EXECUCAO',
    startDate: '2026-10-01',
    endDate: '2027-10-01',
    includedAt: '2026-11-01T10:00:00Z',
    withdrawn: false,
    withdrawnAt: null,
  },
  {
    participantId: 'b6b52147-b42d-4c93-bceb-a932588c8f73',
    studyId: 'f9f23ac7-23a5-4fde-a761-7e6ea612f383',
    title: 'Estudo Clínico de Hipertensão',
    objective: 'Acompanhar a pressão arterial dos participantes.',
    studyStatus: 'ENCERRADO',
    startDate: '2025-01-01',
    endDate: '2025-12-31',
    includedAt: '2025-02-01T10:00:00Z',
    withdrawn: false,
    withdrawnAt: null,
  },
];
