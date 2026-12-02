import { Text, View } from 'react-native';

import { Button } from '@/components/Button';

type ErrorStateProps = {
  message: string;
  onRetry: () => void;
};

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <View className="flex-1 items-center justify-center">
      <Text className="text-center text-base text-danger dark:text-dangerDark">
        {message}
      </Text>
      <View className="mt-4">
        <Button label="Retry" accessibilityLabel="Retry" onPress={onRetry} />
      </View>
    </View>
  );
}
