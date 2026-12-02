import { Text, TextInput, View } from 'react-native';

import { hitTarget } from '@/theme/tokens';

type InputProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  error?: string;
  hint?: string;
  secureTextEntry?: boolean;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  autoComplete?: 'email' | 'password' | 'new-password' | 'off';
  keyboardType?: 'default' | 'email-address';
  textContentType?: 'emailAddress' | 'password' | 'newPassword' | 'none';
};

export function Input({
  label,
  value,
  onChangeText,
  error,
  hint,
  secureTextEntry = false,
  autoCapitalize = 'sentences',
  autoComplete,
  keyboardType = 'default',
  textContentType,
}: InputProps) {
  return (
    <View>
      <Text className="mb-2 text-base text-ink dark:text-inkDark">{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={secureTextEntry}
        autoCapitalize={autoCapitalize}
        autoComplete={autoComplete}
        autoCorrect={false}
        keyboardType={keyboardType}
        textContentType={textContentType}
        className="rounded-card border border-line bg-surface px-4 text-base text-ink dark:border-lineDark dark:bg-surfaceDark dark:text-inkDark"
        style={{ minHeight: hitTarget }}
      />
      {hint ? (
        <Text className="mt-2 text-sm text-muted dark:text-mutedDark">
          {hint}
        </Text>
      ) : null}
      {error ? (
        <Text className="mt-2 text-sm text-danger dark:text-dangerDark">
          {error}
        </Text>
      ) : null}
    </View>
  );
}
