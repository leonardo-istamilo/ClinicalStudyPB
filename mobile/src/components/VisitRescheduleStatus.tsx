import { StyleSheet, Text, View } from 'react-native';

import type { VisitRescheduleRequestResponse } from '../types/visit';
import { theme } from '../theme';

const labels = {
  PENDENTE: 'Pendente',
  APROVADA: 'Aprovada',
  REJEITADA: 'Rejeitada',
} as const;

export function VisitRescheduleStatus({
  request,
}: {
  request: VisitRescheduleRequestResponse | null;
}) {
  if (!request) return null;

  const proposedAt = new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(request.proposedAt));

  return (
    <View style={styles.container}>
      <Text style={styles.status}>Reagendamento: {labels[request.status]}.</Text>
      <Text style={styles.details}>Data proposta: {proposedAt}</Text>
      {!!request.decisionNote && (
        <Text style={styles.details}>Observação: {request.decisionNote}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 8 },
  status: { color: theme.navy, fontSize: 13, fontWeight: '600', marginBottom: 5 },
  details: { color: theme.muted, fontSize: 12, marginBottom: 4 },
});
