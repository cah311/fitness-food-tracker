import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';

export default function PrepScreen() {
  return (
    <Screen>
      <EmptyState
        title="Prep"
        sentence="A grocery list will come from saved videos."
      />
    </Screen>
  );
}
