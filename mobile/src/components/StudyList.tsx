
import { View } from 'react-native';

import type {
  ParticipantWithdrawalRequestResponse,
  Study,
  StudyWithWithdrawalRequest,
} from '../types/study';
import { StudyCard } from './StudyCard';

type Props = {
  studies: (Study | StudyWithWithdrawalRequest)[];
  submittingStudyId?: string | null;
  onRequestWithdrawal?: (
    studyId: string,
    reason: string
  ) => Promise<ParticipantWithdrawalRequestResponse>;
};

export function StudyList({
  studies,
  submittingStudyId = null,
  onRequestWithdrawal,
}: Props) {
  return (
    <View testID="studies-list">
      {studies.map(study => {
        const hasWithdrawalStatus = 'withdrawalRequest' in study;
        const withdrawalRequest: ParticipantWithdrawalRequestResponse | null =
          hasWithdrawalStatus ? study.withdrawalRequest : null;

        return (
          <StudyCard
            key={study.studyId}
            study={study}
            withdrawalRequest={withdrawalRequest}
            submitting={submittingStudyId === study.studyId}
            disabled={
              submittingStudyId !== null &&
              submittingStudyId !== study.studyId
            }
            onRequestWithdrawal={
              hasWithdrawalStatus ? onRequestWithdrawal : undefined
            }
          />
        );
      })}
    </View>
  );
}
