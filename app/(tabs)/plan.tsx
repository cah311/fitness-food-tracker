import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';

export default function PlanScreen() {
  return (
    <Screen>
      <EmptyState
        title="Plan"
        sentence="Planning will ask how much, what is on hand, and which cuisine."
      />
    </Screen>
  );
}
