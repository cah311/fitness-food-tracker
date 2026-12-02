import { setBackgroundColorAsync } from 'expo-system-ui';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'nativewind';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { Platform, View } from 'react-native';

import { colors } from '@/theme/tokens';
import type { AppearanceChoice } from '@/theme/appearance';
import { loadAppearance, saveAppearance } from '@/theme/appearanceStorage';

type AppearanceContextValue = {
  choice: AppearanceChoice;
  setChoice: (choice: AppearanceChoice) => void;
};

const AppearanceContext = createContext<AppearanceContextValue | null>(null);

export function AppearanceProvider({ children }: { children: ReactNode }) {
  const { colorScheme, setColorScheme } = useColorScheme();
  const [choice, setChoiceState] = useState<AppearanceChoice>('system');
  const [ready, setReady] = useState(false);
  const resolved = colorScheme === 'dark' ? 'dark' : 'light';

  useEffect(() => {
    let active = true;

    void loadAppearance().then((stored) => {
      if (!active) {
        return;
      }

      setChoiceState(stored);
      setColorScheme(stored);
      setReady(true);
    });

    return () => {
      active = false;
    };
  }, [setColorScheme]);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') {
      return;
    }

    document.documentElement.classList.toggle('dark', resolved === 'dark');
    document.body.style.backgroundColor = colors[resolved].background;
  }, [resolved]);

  useEffect(() => {
    void setBackgroundColorAsync(colors[resolved].background);
  }, [resolved]);

  const setChoice = useCallback(
    (next: AppearanceChoice) => {
      setChoiceState(next);
      setColorScheme(next);
      void saveAppearance(next);
    },
    [setColorScheme],
  );

  if (!ready) {
    return <View className="flex-1 bg-canvas" />;
  }

  return (
    <AppearanceContext.Provider value={{ choice, setChoice }}>
      <StatusBar style={resolved === 'dark' ? 'light' : 'dark'} />
      <View
        className={
          resolved === 'dark' ? 'dark flex-1 bg-canvasDark' : 'flex-1 bg-canvas'
        }
        style={{ flex: 1 }}
      >
        {children}
      </View>
    </AppearanceContext.Provider>
  );
}

export function useAppearance(): AppearanceContextValue {
  const value = useContext(AppearanceContext);

  if (!value) {
    throw new Error('useAppearance must be used within AppearanceProvider.');
  }

  return value;
}
