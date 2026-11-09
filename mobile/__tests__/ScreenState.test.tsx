
import React from 'react';
import {
  render,
  fireEvent,
} from '@testing-library/react-native';

import { ScreenState } from '../src/components/ScreenState';

describe('ScreenState', () => {

  it('deve renderizar título e descrição', async () => {
    const { getByText } = await render(
      <ScreenState
        title="Nenhum dado encontrado"
        description="Não existem informações disponíveis."
      />
    );

    expect(
      getByText('Nenhum dado encontrado')
    ).toBeTruthy();

    expect(
      getByText('Não existem informações disponíveis.')
    ).toBeTruthy();
  });

  it('não deve mostrar botão sem onRetry', async () => {
    const { queryByTestId } = await render(
      <ScreenState
        title="Lista vazia"
        description="Nenhum registro."
      />
    );

    expect(
      queryByTestId('retry-button')
    ).toBeNull();
  });

  it('deve executar onRetry ao pressionar o botão', async () => {
    const mockRetry = jest.fn();

    const { getByTestId } = await render(
      <ScreenState
        title="Erro"
        description="Falha ao carregar."
        onRetry={mockRetry}
      />
    );

    fireEvent.press(getByTestId('retry-button'));

    expect(mockRetry).toHaveBeenCalledTimes(1);
  });

});
