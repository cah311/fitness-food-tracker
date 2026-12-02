import { Pressable, Text, View } from 'react-native';

import type { AppearanceChoice } from '@/theme/appearance';
import { useAppearance } from '@/theme/AppearanceProvider';

const options: { value: AppearanceChoice; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export function AppearanceControl() {
  const { choice, setChoice } = useAppearance();

  return (
    <View className="mt-6">
      <Text className="text-base font-semibold text-ink dark:text-inkDark">
        Appearance
      </Text>
      <View accessibilityRole="radiogroup" className="mt-3 flex-row gap-2">
        {options.map((option) => {
          const selected = choice === option.value;

          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              accessibilityLabel={`${option.label} appearance`}
              accessibilityState={{ checked: selected }}
              aria-checked={selected}
              onPress={() => setChoice(option.value)}
              className={`min-h-hit flex-1 items-center justify-center rounded-card px-2 ${
                selected
                  ? 'bg-accent dark:bg-accentDark'
                  : 'border border-line dark:border-lineDark'
              }`}
            >
              <Text
                className={`text-base font-semibold ${
                  selected
                    ? 'text-accentLabel dark:text-accentLabelDark'
                    : 'text-ink dark:text-inkDark'
                }`}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
