import { Text } from 'react-native';

import { Screen } from '@/components/Screen';

export default function SettingsScreen() {
  return (
    <Screen>
      <Text
        accessibilityRole="header"
        className="text-center text-3xl font-bold text-neutral-900"
      >
        Settings
      </Text>
      <Text className="mt-3 max-w-md text-center text-base leading-6 text-neutral-600">
        Account and preferences will live here.
      </Text>
    </Screen>
  );
}
