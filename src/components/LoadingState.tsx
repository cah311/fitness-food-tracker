import { Text, View } from 'react-native';

export function LoadingState() {
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel="Loading"
      accessibilityState={{ busy: true }}
      className="flex-1 items-center justify-center"
    >
      <Text className="text-base text-muted dark:text-mutedDark">Loading</Text>
    </View>
  );
}
