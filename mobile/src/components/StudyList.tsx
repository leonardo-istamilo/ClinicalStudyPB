
import { View } from 'react-native';

import type { Study } from '../types/study';
import { StudyCard } from './StudyCard';

type Props = {
  studies: Study[];
};

export function StudyList({ studies }: Props) {
  return (
    <View testID="studies-list">
      {studies.map(study => (
        <StudyCard
          key={study.studyId}
          study={study}
        />
      ))}
    </View>
  );
}
