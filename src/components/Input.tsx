import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { colors, hitTarget } from '@/theme/tokens';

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
  const { colorScheme } = useColorScheme();
  const [hidden, setHidden] = useState(true);
  const iconColor =
    colorScheme === 'dark' ? colors.dark.text : colors.light.text;
  const masked = secureTextEntry && hidden;

  return (
    <View>
      <Text className="mb-2 text-base text-ink dark:text-inkDark">{label}</Text>
      <View>
        <TextInput
          accessibilityLabel={label}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={masked}
          autoCapitalize={autoCapitalize}
          autoComplete={autoComplete}
          autoCorrect={false}
          keyboardType={keyboardType}
          textContentType={textContentType}
          className={`rounded-card border border-line bg-surface px-4 text-base text-ink dark:border-lineDark dark:bg-surfaceDark dark:text-inkDark ${
            secureTextEntry ? 'pr-14' : ''
          }`}
          style={{ minHeight: hitTarget }}
        />
        {secureTextEntry ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            onPress={() => setHidden((current) => !current)}
            className="absolute bottom-0 right-0 h-11 w-11 items-center justify-center"
          >
            <Ionicons
              name={hidden ? 'eye-outline' : 'eye-off-outline'}
              size={22}
              color={iconColor}
            />
          </Pressable>
        ) : null}
      </View>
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
