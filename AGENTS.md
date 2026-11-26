# Read BUILD_PLAN.md first

`BUILD_PLAN.md` is the source of truth for how this project is built. Read it, and `PROGRESS.md`, before starting any task. Work one phase at a time. When a decision there conflicts with a default, follow `BUILD_PLAN.md`.

This is an Expo / React Native app (iOS, Android, and web) for high-protein meal planning. Mobile is the product. The web build is the same app plus, later, curator tools.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt and follow its links. Never answer from memory.

## Commands

This repo uses pnpm. Install native modules with `pnpm expo install <package>` so versions match the SDK. Do not use `pnpm add` for packages that ship native code.

```bash
pnpm expo start          # dev server. Press w for web.
pnpm lint                # eslint
pnpm typecheck           # tsc --noEmit
pnpm test                # jest
pnpm dlx expo-doctor     # dependency and config checks
pnpm expo install --fix  # align package versions with the SDK
```

Run lint, typecheck, and tests before declaring a task done.

## Layout

- Routes live in `app/`. Every file there is a screen. `_layout.tsx` files define navigators. Keep components, hooks, and other non-route code in `src/`.
- Import shared code with the `@/` alias, which maps to `src/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Style with NativeWind (`className`). Theme tokens live in `src/theme/`.
- Platform-specific code uses the `.ios.tsx`, `.android.tsx`, and `.web.tsx` suffixes.
- Screens stay thin. Logic lives in `src/features/<feature>/`.
- `ios/` and `android/` are generated. Never create or edit them by hand. Configure native behavior in `app.config.ts` and config plugins.

## Secrets

No secret keys in the app bundle. Client-safe variables use the `EXPO_PUBLIC_` prefix and are listed in `.env.example`. YouTube, Gemini, and the Supabase service role key go in Supabase Edge Function secrets only.

## Building with EAS

Use EAS to build, sign, and submit (`eas build`, `eas submit`) and to ship JavaScript updates (`eas update`). Run the CLI as `pnpm exec eas-cli <command>`. Docs: https://docs.expo.dev/eas/index.md

Expo Go only includes its bundled native modules. After adding a library with native code outside that set, the app needs a development build.
