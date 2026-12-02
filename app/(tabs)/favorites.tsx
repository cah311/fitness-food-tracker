import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';
import { useAuth } from '@/features/auth/AuthProvider';
import { useRequireUser } from '@/features/auth/useRequireUser';

export default function FavoritesScreen() {
  const { session } = useAuth();
  const requireUser = useRequireUser();

  return (
    <Screen>
      <EmptyState
        title="Favorites"
        sentence={
          session
            ? 'Saved videos arrive in a later update.'
            : 'Saving needs an account.'
        }
        action={
          session ? undefined : (
            <Button
              label="Sign in"
              accessibilityLabel="Sign in"
              onPress={() => {
                requireUser();
              }}
            />
          )
        }
      />
    </Screen>
  );
}
