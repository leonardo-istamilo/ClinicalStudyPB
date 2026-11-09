
import React from 'react';
import {
  fireEvent,
  render,
} from '@testing-library/react-native';

import { VisitCard } from '../src/components/VisitCard';
import { VisitList } from '../src/components/VisitList';
import VisitsScreen from '../src/app/(participant)/visits';

import {
  mockUpcomingVisits,
  mockVisitHistory,
} from '../src/mocks/visits';

describe('Componentes de Visitas', () => {
  it('deve renderizar os dados do VisitCard', async () => {
    const { getByText } = await render(
      <VisitCard visit={mockUpcomingVisits[0]} />
    );

    expect(
      getByText('Consulta de acompanhamento')
    ).toBeTruthy();

    expect(
      getByText('Data: 12/11/2026')
    ).toBeTruthy();

    expect(
      getByText('Agendada')
    ).toBeTruthy();
  });

  it('deve renderizar a lista de visitas', async () => {
    const { getByTestId } = await render(
      <VisitList
        visits={mockUpcomingVisits}
        testID="test-visit-list"
      />
    );

    expect(
      getByTestId('test-visit-list')
    ).toBeTruthy();

    expect(getByTestId('visit-card-1')).toBeTruthy();
    expect(getByTestId('visit-card-2')).toBeTruthy();
  });

  it('deve exibir próximas visitas e histórico', async () => {
    const { getByTestId, getByText } = await render(
      <VisitsScreen />
    );

    expect(
      getByText('Próximas visitas')
    ).toBeTruthy();

    expect(
      getByText('Histórico de visitas')
    ).toBeTruthy();

    expect(
      getByTestId('upcoming-visits')
    ).toBeTruthy();

    expect(
      getByTestId('visits-history')
    ).toBeTruthy();

    expect(mockVisitHistory.length).toBeGreaterThan(0);
  });

  it('deve renderizar o estado vazio', async () => {
    const { getByTestId, getByText } = await render(
      <VisitsScreen />
    );

    await fireEvent.press(
      getByTestId('visits-state-empty')
    );

    expect(
      getByText('Nenhuma visita encontrada')
    ).toBeTruthy();
  });

  it('deve renderizar erro e tentar novamente', async () => {
    const { getByTestId, getByText } = await render(
      <VisitsScreen />
    );

    await fireEvent.press(
      getByTestId('visits-state-error')
    );

    expect(
      getByText('Erro ao carregar visitas')
    ).toBeTruthy();

    await fireEvent.press(
      getByTestId('retry-button')
    );

    expect(
      getByTestId('upcoming-visits')
    ).toBeTruthy();

    expect(
      getByTestId('visits-history')
    ).toBeTruthy();
  });
});
