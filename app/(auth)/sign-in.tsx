import { Text } from 'react-native';

import { Screen } from '@/components/Screen';

export default function SignInScreen() {
  return (
    <Screen>
      <Text
        accessibilityRole="header"
        className="text-center text-3xl font-bold text-neutral-900"
      >
        Sign in
      </Text>
      <Text className="mt-3 max-w-md text-center text-base leading-6 text-neutral-600">
        Accounts arrive in a later update. You will be able to save favorites
        and meal plans.
      </Text>
    </Screen>
  );
}
