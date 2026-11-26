# Progress

A fresh session should read this file, then `BUILD_PLAN.md`, before writing code.

## 2026-11-26 — Phase 1 / scaffold

- Done: Filled in the App Brief. Scaffolded an Expo SDK 58 app (Expo Router, strict TypeScript, pnpm) and reshaped it to the `BUILD_PLAN.md` layout: routes in `app/`, shared code in `src/` behind the `@/` alias. Added NativeWind 4.2.7 with Tailwind 3.4, ESLint, Prettier, Jest, and a Home screen test. Added `app.config.ts`, `eas.json` (development, preview, production), `.env.example`, `AGENTS.md`, and this file. The app opens on a Home tab and a Settings tab.
- Decisions made:
  - Working title is "Protein Meal Planner". The final name and bundle IDs wait for Phase 6.
  - Browsing and planning will work signed out. Favorites and saved plans require an account. Not built yet.
  - No payments, so Phase 7 is skipped. No push notifications. Email and food preferences are the only personal data.
  - Out of v1: videos from platforms other than YouTube, users adding or searching for videos themselves, and ranking from comments.
  - YouTube forbids a score computed from views, likes, or other API data, and stored counts must be refreshed at least every 30 days. Matching videos will be ordered by YouTube's own view count, then like count, refreshed on a schedule. Saves inside the app are a separate, labelled sort.
  - YouTube provides no transcript API for videos we do not own, and scraping is against its policies. Gemini generates each written recipe from the public YouTube link, and the result is saved once per video. That link input is a preview feature, so its pricing and limits can change. Macros are the creator's when the video states them, and an estimate, labelled as one, otherwise.
  - v1 plays YouTube only. The data model will carry a platform field from the start. TikTok, Instagram, Facebook, and X come later, as curator-added links that play in the app and open in the native app. Embeds are free; view and like counts for other people's videos on those platforms are not available without the owner or a paid API.
  - Routes live in the root `app/` directory, as `BUILD_PLAN.md` specifies. The Expo template now generates `src/app/`; that was moved.
  - Tabs use Expo Router's native tabs, which Expo Go includes and which fall back to a basic tab bar on web. Phase 5 replaces the web tab bar with a sidebar.
  - The template's web output was `server`. This app uses a single-page web bundle so the dev server and NativeWind share one client build.
  - Branch names in this environment use the `cursor/<name>-b300` form. The pull request keeps the build plan's name, `phase-1-scaffold`.
  - NativeWind 4.2.7 documents support through Expo SDK 57. This project stays on SDK 58, because that is Expo's current SDK and the only one Expo Go runs. Two project fixes make that pairing render: `react-native-css-interop` is a direct dependency so pnpm exposes its JSX runtime to Metro, and Tailwind `darkMode` is `class` because NativeWind's web runtime throws on the default `media` setting.
- Known issues:
  - There are no phone simulators in this environment, so iOS and Android are checked in Expo Go from the pull request's test steps.
  - Supabase, YouTube, and Gemini are not connected. The client throws a clear error if something calls it before the public env vars are set, and nothing in this phase calls it.
- Next: Phase 2, the design system and the Plan, Browse, Favorites, Prep, and Settings tabs. Before Phase 3, add the Supabase URL and anon key. Before Phase 4, add the creators to showcase, a YouTube Data API key, and a Gemini API key, the last two as Edge Function secrets.
