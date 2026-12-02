import AsyncStorage from '@react-native-async-storage/async-storage';

import { isAppearanceChoice, type AppearanceChoice } from '@/theme/appearance';

const storageKey = 'protein-meal-planner.appearance';

export type { AppearanceChoice };

export async function loadAppearance(): Promise<AppearanceChoice> {
  try {
    const stored = await AsyncStorage.getItem(storageKey);
    if (isAppearanceChoice(stored)) {
      return stored;
    }
  } catch {
    // A storage failure leaves the app on the system appearance.
  }

  return 'system';
}

export async function saveAppearance(choice: AppearanceChoice): Promise<void> {
  try {
    await AsyncStorage.setItem(storageKey, choice);
  } catch {
    // The in-memory choice still applies for this session.
  }
}
