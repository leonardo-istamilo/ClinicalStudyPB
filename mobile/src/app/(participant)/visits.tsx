
import { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
} from 'react-native';

import { ScreenState } from '../../components/ScreenState';
import { theme } from '../../theme';

type ViewState = 'empty' | 'error';

export default function VisitsScreen() {
  const [state, setState] = useState<ViewState>('empty');

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.intro}>
        Acompanhe suas próximas visitas e o
        histórico de comparecimento.
      </Text>

      {state === 'empty' ? (
        <ScreenState
          title="Nenhuma visita encontrada"
          description="Suas visitas agendadas aparecerão aqui quando estiverem disponíveis."
        />
      ) : (
        <ScreenState
          title="Erro ao carregar visitas"
          description="Não foi possível obter as visitas."
          onRetry={() => setState('empty')}
        />
      )}

      {__DEV__ && (
        <TouchableOpacity
          testID="visits-toggle-error"
          style={styles.demo}
          onPress={() =>
            setState(current =>
              current === 'empty' ? 'error' : 'empty'
            )
          }
        >
          <Text style={styles.demoText}>
            Simular {state === 'empty' ? 'erro' : 'lista vazia'}
          </Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: theme.white,
  },
  content: {
    padding: 20,
    flexGrow: 1,
  },
  intro: {
    fontSize: 12,
    color: theme.muted,
  },
  demo: {
    alignItems: 'center',
    marginTop: 30,
    padding: 12,
  },
  demoText: {
    fontSize: 12,
    color: theme.teal,
  },
});
