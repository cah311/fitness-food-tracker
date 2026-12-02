import { Link, Stack } from 'expo-router';
import { Text, View } from 'react-native';

import { Screen } from '@/components/Screen';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Not found' }} />
      <Screen>
        <View className="flex-1 items-center justify-center">
          <Text
            accessibilityRole="header"
            className="text-center text-xl font-semibold text-ink dark:text-inkDark"
          >
            That page is not in the app.
          </Text>
          <Link
            href="/plan"
            accessibilityLabel="Back to plan"
            className="mt-4 min-h-hit justify-center"
          >
            <Text className="text-base text-accent dark:text-accentDark">
              Back to plan
            </Text>
          </Link>
        </View>
      </Screen>
    </>
  );
}
