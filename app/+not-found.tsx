import { Link, Stack } from 'expo-router';
import { Text, View } from 'react-native';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Not found' }} />
      <View className="flex-1 items-center justify-center bg-white px-6">
        <Text
          accessibilityRole="header"
          className="text-center text-xl font-semibold text-neutral-900"
        >
          That page is not in the app.
        </Text>
        <Link
          href="/"
          accessibilityLabel="Back to home"
          className="mt-4 min-h-11 justify-center"
        >
          <Text className="text-base text-blue-700">Back to home</Text>
        </Link>
      </View>
    </>
  );
}
