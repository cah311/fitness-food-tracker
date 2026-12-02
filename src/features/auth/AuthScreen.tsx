import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';

import { Screen } from '@/components/Screen';

export function AuthScreen({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const router = useRouter();

  return (
    <Screen>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1"
      >
        <ScrollView keyboardShouldPersistTaps="handled" className="flex-1">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            onPress={() => {
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace('/plan');
              }
            }}
            className="min-h-hit justify-center self-start"
          >
            <Text className="text-base font-semibold text-accent dark:text-accentDark">
              Back
            </Text>
          </Pressable>
          <Text
            accessibilityRole="header"
            className="mt-2 text-3xl font-bold text-ink dark:text-inkDark"
          >
            {title}
          </Text>
          <ViewGap>{children}</ViewGap>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

function ViewGap({ children }: { children: ReactNode }) {
  return <View className="mt-6 gap-4 pb-8">{children}</View>;
}
