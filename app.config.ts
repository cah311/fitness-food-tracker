import type { ExpoConfig } from 'expo/config';

/**
 * Public configuration. Client-safe values use the EXPO_PUBLIC_ prefix and are
 * read in the app from process.env. Anything secret (YouTube, Gemini, the
 * Supabase service role) stays in Supabase Edge Function secrets, never here.
 */
const config = {
  name: 'Protein Meal Planner',
  slug: 'protein-meal-planner',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  scheme: 'proteinmealplanner',
  userInterfaceStyle: 'automatic',
  ios: {
    icon: './assets/expo.icon',
  },
  android: {
    adaptiveIcon: {
      backgroundColor: '#E6F4FE',
      foregroundImage: './assets/images/android-icon-foreground.png',
      backgroundImage: './assets/images/android-icon-background.png',
      monochromeImage: './assets/images/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
  },
  web: {
    bundler: 'metro',
    output: 'single',
    favicon: './assets/images/favicon.png',
  },
  plugins: [
    'expo-router',
    'expo-secure-store',
    [
      'expo-splash-screen',
      {
        backgroundColor: '#208AEF',
        image: './assets/images/splash-icon.png',
        imageWidth: 76,
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
  extra: {
    // True once EXPO_PUBLIC_SUPABASE_URL is set. The key itself is not copied here.
    supabaseConfigured: Boolean(process.env.EXPO_PUBLIC_SUPABASE_URL),
  },
} satisfies ExpoConfig;

export default config;
