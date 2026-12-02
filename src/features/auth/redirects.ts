import * as Linking from 'expo-linking';

export function authRedirect(path: string): string {
  return Linking.createURL(path);
}
