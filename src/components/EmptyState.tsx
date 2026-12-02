import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

type EmptyStateProps = {
  title: string;
  sentence: string;
  action?: ReactNode;
};

export function EmptyState({ title, sentence, action }: EmptyStateProps) {
  return (
    <View className="flex-1 items-center justify-center">
      <Text
        accessibilityRole="header"
        className="text-center text-3xl font-bold text-ink dark:text-inkDark"
      >
        {title}
      </Text>
      <Text className="mt-3 max-w-md text-center text-base leading-6 text-muted dark:text-mutedDark">
        {sentence}
      </Text>
      {action ? <View className="mt-6">{action}</View> : null}
    </View>
  );
}
