import { Text } from 'react-native';

import { Screen } from '@/components/Screen';

export default function HomeScreen() {
  return (
    <Screen>
      <Text
        accessibilityRole="header"
        className="text-center text-3xl font-bold text-neutral-900"
      >
        Protein Meal Planner
      </Text>
      <Text className="mt-3 max-w-md text-center text-base leading-6 text-neutral-600">
        High-protein meal planning from creator cooking videos. Planning, the
        video directory, and written recipes are on the way.
      </Text>
    </Screen>
  );
}
