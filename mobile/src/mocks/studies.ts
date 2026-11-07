
import type { Study } from '../types/study';

export const mockStudies: Study[] = [
  {
    id: '1',
    title: 'Estudo Clínico de Diabetes',
    code: 'EST-001',
    status: 'Em andamento',
    description:
      'Acompanhamento de participantes em estudo clínico.',
  },
  {
    id: '2',
    title: 'Estudo Clínico de Hipertensão',
    code: 'EST-002',
    status: 'Concluído',
    description:
      'Estudo de acompanhamento da pressão arterial.',
  },
];
