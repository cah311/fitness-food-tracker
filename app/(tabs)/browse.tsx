import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';

export default function BrowseScreen() {
  return (
    <Screen>
      <EmptyState
        title="Browse"
        sentence="This will be the creator directory."
      />
    </Screen>
  );
}
