
import { View } from 'react-native';

import type { Visit, VisitWithAttendance, VisitWithReschedule } from '../types/visit';
import { VisitCard } from './VisitCard';

type Props = {
  visits: (Visit | VisitWithAttendance | VisitWithReschedule)[];
  testID?: string;
  attendanceActions?: {
    busyVisitId: string | null;
    feedbackVisitId: string | null;
    feedback: string | null;
    onConfirm: (scheduledVisitId: string) => Promise<void>;
    onRequestReschedule: (
      scheduledVisitId: string,
      proposedAt: string,
      reason: string
    ) => Promise<void>;
  };
};

export function VisitList({ visits, testID, attendanceActions }: Props) {
  return (
    <View testID={testID}>
      {visits.map(visit => (
        <VisitCard
          key={visit.scheduledVisitId}
          visit={visit}
          attendanceActions={
            attendanceActions
              ? {
                  busy:
                    attendanceActions.busyVisitId ===
                    visit.scheduledVisitId,
                  disabled:
                    attendanceActions.busyVisitId !== null &&
                    attendanceActions.busyVisitId !==
                      visit.scheduledVisitId,
                  feedback:
                    attendanceActions.feedbackVisitId ===
                    visit.scheduledVisitId
                      ? attendanceActions.feedback
                      : null,
                  onConfirm: attendanceActions.onConfirm,
                  onRequestReschedule:
                    attendanceActions.onRequestReschedule,
                }
              : undefined
          }
        />
      ))}
    </View>
  );
}
