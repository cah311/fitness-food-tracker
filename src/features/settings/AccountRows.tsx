import { Pressable, Text, View } from 'react-native';

type AccountRowsProps = {
  email: string | null;
  roleLabel: string | null;
  profileError: string | null;
  signingOut: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onRetryProfile: () => void;
};

export function AccountRows({
  email,
  roleLabel,
  profileError,
  signingOut,
  onSignIn,
  onSignOut,
  onRetryProfile,
}: AccountRowsProps) {
  return (
    <View className="mt-8">
      <Text className="text-base font-semibold text-ink dark:text-inkDark">
        Account
      </Text>
      {email ? (
        <View className="min-h-hit justify-center border-b border-line py-3 dark:border-lineDark">
          <Text className="text-base text-ink dark:text-inkDark">{email}</Text>
          {roleLabel ? (
            <Text className="text-sm text-muted dark:text-mutedDark">
              {roleLabel}
            </Text>
          ) : null}
          {profileError ? (
            <View className="mt-3">
              <Text className="text-sm text-danger dark:text-dangerDark">
                {profileError}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Retry loading profile"
                onPress={onRetryProfile}
                className="min-h-hit justify-center"
              >
                <Text className="text-base font-semibold text-accent dark:text-accentDark">
                  Retry
                </Text>
              </Pressable>
            </View>
          ) : null}
        </View>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sign in"
          onPress={onSignIn}
          className="min-h-hit justify-center border-b border-line py-3 dark:border-lineDark"
        >
          <Text className="text-base text-ink dark:text-inkDark">Sign in</Text>
        </Pressable>
      )}
      {email ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sign out"
          accessibilityState={{ disabled: signingOut }}
          disabled={signingOut}
          onPress={onSignOut}
          className="min-h-hit justify-center border-b border-line py-3 dark:border-lineDark"
        >
          <Text className="text-base text-ink dark:text-inkDark">Sign out</Text>
        </Pressable>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Delete account. Arrives in Phase 6"
        accessibilityState={{ disabled: true }}
        disabled
        className="min-h-hit justify-center border-b border-line py-3 opacity-40 dark:border-lineDark"
      >
        <Text className="text-base text-ink dark:text-inkDark">
          Delete account
        </Text>
        <Text className="text-sm text-muted dark:text-mutedDark">
          Arrives in Phase 6
        </Text>
      </Pressable>
    </View>
  );
}
