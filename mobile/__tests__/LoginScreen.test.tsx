import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import LoginScreen from '../src/app/index';

const mockReplace = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({
    replace: mockReplace,
  }),
}));

describe('LoginScreen (Mobile Setup)', () => {
  beforeEach(() => {
    mockReplace.mockClear();
  });

  it('deve renderizar o título do projeto e o subtítulo do portal', async () => {
    const { getByText } = await render(<LoginScreen />);
    
    expect(getByText('ClinicalStudyPB')).toBeTruthy();
    expect(getByText('Portal do Participante')).toBeTruthy();
  });

  it('deve navegar para a área do participante ao pressionar o botão de entrar', async () => {
    const { getByTestId } = await render(<LoginScreen />);
    
    const button = getByTestId('login-button');
    fireEvent.press(button);
    
    expect(mockReplace).toHaveBeenCalledWith('/(participant)/studies');
  });
});