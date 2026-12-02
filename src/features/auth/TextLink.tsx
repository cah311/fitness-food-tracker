import { Pressable, Text } from 'react-native';

export function TextLink({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="min-h-hit justify-center"
    >
      <Text className="text-base font-semibold text-accent dark:text-accentDark">
        {label}
      </Text>
    </Pressable>
  );
}
