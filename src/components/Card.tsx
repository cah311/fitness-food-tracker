import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

type CardProps = {
  title?: ReactNode;
  children: ReactNode;
};

export function Card({ title, children }: CardProps) {
  return (
    <View className="rounded-card border border-line bg-surface p-4 dark:border-lineDark dark:bg-surfaceDark">
      {title ? (
        <Text
          accessibilityRole="header"
          className="mb-2 text-lg font-semibold text-ink dark:text-inkDark"
        >
          {title}
        </Text>
      ) : null}
      {children}
    </View>
  );
}
