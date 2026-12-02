export type AppearanceChoice = 'system' | 'light' | 'dark';

export function isAppearanceChoice(
  value: string | null,
): value is AppearanceChoice {
  return value === 'system' || value === 'light' || value === 'dark';
}
