import * as SecureStore from 'expo-secure-store';

import { splitSecureValue } from '@/lib/secureStoreValue';

async function deleteQuietly(key: string): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(key);
  } catch {
    // Missing keys are already gone.
  }
}

/**
 * Session storage for iOS and Android. Values live in the secure store.
 * Long sessions are split across keys because a single value can be rejected.
 */
export const authStorage = {
  async getItem(key: string): Promise<string | null> {
    const countRaw = await SecureStore.getItemAsync(`${key}.n`);

    if (!countRaw) {
      return SecureStore.getItemAsync(key);
    }

    const count = Number(countRaw);

    if (!Number.isInteger(count) || count < 1) {
      return null;
    }

    const parts: string[] = [];

    for (let index = 0; index < count; index += 1) {
      const part = await SecureStore.getItemAsync(`${key}.${index}`);

      if (part == null) {
        return null;
      }

      parts.push(part);
    }

    return parts.join('');
  },

  async setItem(key: string, value: string): Promise<void> {
    await this.removeItem(key);
    const parts = splitSecureValue(value);

    if (parts.length === 1) {
      await SecureStore.setItemAsync(key, parts[0] ?? '');
      return;
    }

    for (let index = 0; index < parts.length; index += 1) {
      await SecureStore.setItemAsync(`${key}.${index}`, parts[index] ?? '');
    }

    await SecureStore.setItemAsync(`${key}.n`, String(parts.length));
  },

  async removeItem(key: string): Promise<void> {
    const countRaw = await SecureStore.getItemAsync(`${key}.n`);

    if (countRaw) {
      const count = Number(countRaw);

      if (Number.isInteger(count) && count > 0) {
        for (let index = 0; index < count; index += 1) {
          await deleteQuietly(`${key}.${index}`);
        }
      }

      await deleteQuietly(`${key}.n`);
    }

    await deleteQuietly(key);
  },
};
