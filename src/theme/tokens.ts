/**
 * Design tokens. Tailwind's theme.extend reads this file.
 * Accent is one green hue. Light `#0E6B4F` with white text is about 6.5:1.
 * Dark `#3DDC97` with `#06281C` text is about 9:1, and on `#111111` about 10:1.
 * Danger `#B42318` with white text is about 6.6:1. Dark `#FF8A80` on `#111111` is about 8:1.
 */
export const colors = {
  light: {
    background: '#FFFFFF',
    surface: '#F4F4F5',
    text: '#171717',
    muted: '#525252',
    border: '#E4E4E7',
    accent: '#0E6B4F',
    accentLabel: '#FFFFFF',
    danger: '#B42318',
    dangerLabel: '#FFFFFF',
  },
  dark: {
    background: '#111111',
    surface: '#1C1C1C',
    text: '#F5F5F5',
    muted: '#A3A3A3',
    border: '#2E2E2E',
    accent: '#3DDC97',
    accentLabel: '#06281C',
    danger: '#FF8A80',
    dangerLabel: '#2A0A08',
  },
} as const;

/** 4, 8, 12, 16, 24, 32. Screen padding uses 24. */
export const space = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  6: 24,
  8: 32,
} as const;

export const radius = 12;

export const hitTarget = 44;
