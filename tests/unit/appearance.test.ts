import { isAppearanceChoice } from '@/theme/appearance';

describe('appearance choice', () => {
  test('accepts system, light, and dark', () => {
    expect(isAppearanceChoice('system')).toBe(true);
    expect(isAppearanceChoice('light')).toBe(true);
    expect(isAppearanceChoice('dark')).toBe(true);
    expect(isAppearanceChoice('blue')).toBe(false);
    expect(isAppearanceChoice(null)).toBe(false);
  });
});
