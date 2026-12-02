import { Pressable, Text } from 'react-native';

type ButtonProps = {
  label: string;
  accessibilityLabel: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary';
};

export function Button({
  label,
  accessibilityLabel,
  onPress,
  disabled = false,
  variant = 'primary',
}: ButtonProps) {
  const look =
    variant === 'primary'
      ? 'bg-accent dark:bg-accentDark'
      : 'border border-line bg-transparent dark:border-lineDark';
  const text =
    variant === 'primary'
      ? 'text-base font-semibold text-accentLabel dark:text-accentLabelDark'
      : 'text-base font-semibold text-ink dark:text-inkDark';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={`min-h-hit min-w-hit items-center justify-center rounded-card px-4 ${look}`}
      style={({ pressed }) => ({
        opacity: disabled ? 0.4 : pressed ? 0.7 : 1,
      })}
    >
      <Text className={text}>{label}</Text>
    </Pressable>
  );
}
