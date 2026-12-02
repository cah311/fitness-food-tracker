import { Stack, usePathname, useRouter } from 'expo-router';
import { useEffect } from 'react';

import { useAuth } from '@/features/auth/AuthProvider';

export default function AuthLayout() {
  const { session } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const choosingPassword = pathname.endsWith('reset-password');

  useEffect(() => {
    if (session && !choosingPassword) {
      router.replace('/plan');
    }
  }, [session, choosingPassword, router]);

  return <Stack screenOptions={{ headerShown: false }} />;
}
