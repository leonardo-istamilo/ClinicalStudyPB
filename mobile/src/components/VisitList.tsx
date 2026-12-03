
import { View } from 'react-native';

import type { Visit } from '../types/visit';
import { VisitCard } from './VisitCard';

type Props = {
  visits: Visit[];
  testID?: string;
};

export function VisitList({ visits, testID }: Props) {
  return (
    <View testID={testID}>
      {visits.map(visit => (
        <VisitCard
          key={visit.scheduledVisitId}
          visit={visit}
        />
      ))}
    </View>
  );
}
