/**
 * Some iOS versions reject SecureStore values around 2048 bytes. Expo does not
 * enforce a limit. Auth sessions are split so each stored piece stays under it.
 */
export const SECURE_STORE_CHUNK = 1800;

export function splitSecureValue(
  value: string,
  size = SECURE_STORE_CHUNK,
): string[] {
  if (value.length <= size) {
    return [value];
  }

  const parts: string[] = [];

  for (let index = 0; index < value.length; index += size) {
    parts.push(value.slice(index, index + size));
  }

  return parts;
}
