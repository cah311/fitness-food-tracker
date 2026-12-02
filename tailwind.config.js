const fs = require('fs');
const path = require('path');
const ts = require('typescript');

/** Tailwind cannot import TypeScript. Transpile the token module so the theme uses those values. */
function loadTokens() {
  const source = fs.readFileSync(
    path.join(__dirname, 'src/theme/tokens.ts'),
    'utf8',
  );
  const output = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
    },
  }).outputText;
  const exportsObject = {};
  const load = new Function('exports', output);
  load(exportsObject);
  return exportsObject;
}

const { colors, space, radius, hitTarget } = loadTokens();

/** @type {import('tailwindcss').Config} */
module.exports = {
  // `class` is required. NativeWind's web runtime sets the color scheme when the
  // CSS loads, and the default `media` mode throws instead of rendering.
  darkMode: 'class',
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      spacing: {
        1: space[1],
        2: space[2],
        3: space[3],
        4: space[4],
        6: space[6],
        8: space[8],
        hit: hitTarget,
      },
      borderRadius: {
        card: radius,
      },
      colors: {
        canvas: colors.light.background,
        canvasDark: colors.dark.background,
        surface: colors.light.surface,
        surfaceDark: colors.dark.surface,
        ink: colors.light.text,
        inkDark: colors.dark.text,
        muted: colors.light.muted,
        mutedDark: colors.dark.muted,
        line: colors.light.border,
        lineDark: colors.dark.border,
        accent: colors.light.accent,
        accentDark: colors.dark.accent,
        accentLabel: colors.light.accentLabel,
        accentLabelDark: colors.dark.accentLabel,
        danger: colors.light.danger,
        dangerDark: colors.dark.danger,
      },
    },
  },
  plugins: [],
};
