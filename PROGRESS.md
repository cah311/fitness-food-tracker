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

## 2026-11-30 — Specification saved from the chat reports

- Done: Saved the 29 November 2026 chat reports as `docs/specification.md`. That file is the product and phase reference for later work. It covers Parts A through F: version 1 scope, data and security, journeys, how work is run, and Phases 1 through 8 with Phase 7 skipped.
- Decisions made: The command transcript and research log were not copied. They are not requirements. `BUILD_PLAN.md` still wins if a locked rule disagrees with the specification. In the Alex example, the source sentence listed butter chicken before biryani and then said biryani is first. The file follows the sort rule and the parenthetical: same view count, more likes, so biryani is first.
- Known issues: Some journey diagrams in the PDF were images whose text layer repeated an earlier chart. The written rules are in the specification. Those duplicate images are not.
- Next: Phase 2, the design system and the Plan, Browse, Favorites, Prep, and Settings tabs. Before Phase 3, add the Supabase URL and anon key. Before Phase 4, add the creators to showcase, a YouTube Data API key, and a Gemini API key, the last two as Edge Function secrets.

## 2026-11-30 — Phase 2 / design system and navigation

- Done: Replaced the Home tab with Plan, Browse, Favorites, Prep, and Settings. Added the shared screen frame, button, input, card, empty, loading, and error components, and tests for them. Settings can switch System, Light, and Dark. The choice is stored on the device. Account, sign out, and delete account are visible and disabled.
- Decisions made:
  - Accent is `#0E6B4F` in light mode and `#3DDC97` in dark mode, the same green. White on the light accent is about 6.5:1. Near-black `#06281C` on the dark accent is about 9:1. Danger is `#B42318` in light mode and `#FF8A80` in dark mode.
  - Placeholder copy follows the phase: Plan says planning will ask how much, what is on hand, and which cuisine. Browse says this will be the creator directory. Favorites says saving needs an account. Prep says a grocery list will come from saved videos. The Phase 1 Home sentence is no longer on screen.
  - Added `@react-native-async-storage/async-storage` so the appearance choice survives a restart. Nothing already installed could store a preference on iOS and Android. Expo Go includes it.
  - Dark mode is the `dark` class on the root, because Tailwind is `darkMode: 'class'`.
- Known issues:
  - Supabase, YouTube, and Gemini are still not connected.
  - iOS Expo Go on this machine asked for the same Expo account in the Expo Go app as in the terminal (`cah311`).
- Next: Phase 3, accounts. Before that, add the Supabase URL and anon key. Before Phase 4, add the creators to showcase, a YouTube Data API key, and a Gemini API key, the last two as Edge Function secrets.

How to test on a phone: pull this branch, run `pnpm expo start`, and scan the QR code with Expo Go. Open Plan, Browse, Favorites, Prep, and Settings. On Settings, tap System, Light, and Dark. Leave and reopen the app and confirm the choice stuck. Account, Sign out, and Delete account do nothing and say "In a later update". On the web, narrow the window. The tabs stay in a row. Orientation stays portrait.

## 2026-12-01 — Phase 3 / accounts

- Done: Sign up, sign in, forgot password, and a new-password screen. Settings shows the signed-in email and role, and sign out works. Delete account stays disabled until Phase 6. The first migration creates `profiles` with row-level security, a member-only insert, and a trigger that creates the profile when the auth user is created. Plan and Browse stay available signed out. Favorites asks a signed-out person to sign in.
- Decisions made:
  - Added `expo-secure-store` so the native session is stored in the secure store, as Section 9 requires. Expo Go includes it. Sessions longer than 1800 characters are split across keys because some iOS versions reject a SecureStore value near 2048 bytes. The web session stays in the browser's own storage.
  - Added `react-hook-form`, `zod`, and `@hookform/resolvers` for the auth forms and the shared schemas. The password rule on the form is at least 6 characters, which is Supabase's default. A stricter rule set in the Supabase dashboard is shown on the password field when the server rejects it.
  - The publishable key (`sb_publishable_…`) is the value for `EXPO_PUBLIC_SUPABASE_ANON_KEY`. The secret key stays out of the app.
  - A signed-in visit to sign in, sign up, or forgot password returns to Plan. The reset-password screen stays open so the email link can set a new password, then returns to sign in.
  - Forgot password always says "If an account exists, a reset message is on its way."
  - The owner sets the first curator with SQL. An authenticated user who edits `role` keeps the old role. `private.is_curator()` is ready for later policies.
  - Policy checks live in `supabase/tests/profiles_rls.sql`. They roll back. Run that file in the SQL editor after the migration. This environment did not apply it to the hosted database.
- Known issues:
  - The migration has to be applied before a profile can load. Run `supabase/migrations/0001_profiles.sql` in the Supabase SQL editor, then `supabase/tests/profiles_rls.sql`.
  - `https://sjklgqbuphlownktemc.supabase.co` does not resolve. Copy the project URL from the Supabase Connect dialog into `.env` if that host is not the one shown there.
  - Add `http://localhost:8081/reset-password` and the Expo redirect from a phone to Authentication → URL configuration, or the reset email opens Supabase's default site instead of the app.
  - If "Confirm email" is on, sign-up asks the person to open the email before a session exists. Turn it off for local testing, or confirm the message, then sign in.
  - Phone checks still need Expo Go signed in as the same Expo account as the terminal (`cah311`).
- Next: Phase 4, one feature at a time, starting with the creator directory and playback. Before that, name the creators to showcase. YouTube and Gemini keys stay in Edge Function secrets.

How to test on a phone: pull this branch, copy `.env.example` to `.env`, and fill in the Supabase URL and publishable key. Apply the profiles migration. Run `pnpm expo start` and scan the QR code with Expo Go. On Settings, tap Sign in, create an account, and land on Plan. Sign out. Open the web app, sign in with the same email, and confirm Settings shows that email. On Favorites, while signed out, tap Sign in. Plan and Browse open without an account. Delete account stays disabled and says "Arrives in Phase 6".

## 2026-12-03 — Phase 3 / sign-up failure and password visibility

- Done: Password fields have a show/hide control. When Supabase refuses a new account, the screen shows Supabase's message. The phone now supplies a SHA-256 digest so the sign-up challenge is not sent as plain text.
- Decisions made: Added `expo-crypto` because Expo Go has no Web Crypto digest, and Supabase was warning that the code challenge would fall back to plain. Added `@expo/vector-icons` for the eye icon. The sign-in screen still hides whether an email is registered.
- Known issues: The profiles migration still has to be applied in the SQL editor. A message about a database error or a confirmation email is Supabase refusing the account for that reason.
- Next: Phase 4, one feature at a time, starting with the creator directory and playback. Before that, name the creators to showcase. YouTube and Gemini keys stay in Edge Function secrets.

## 2026-12-03 — Phase 4.1 / directory and playback

- Done: Browse lists published videos with ingredient, cuisine, and dish filters, catalog search, and the three sorts. A video screen plays YouTube's embed and opens `https://www.youtube.com/watch?v=`. The migration adds creators, videos, metrics, tags, aliases, video tags, favorites, and the public save-count view. Recipes are not in this migration. The video screen says the written recipe is not up yet. Save explains that saving arrives in a later update.
- Decisions made:
  - No creator list was available, so nothing was seeded. The owner adds creators and videos in the Supabase SQL editor or table editor. Unit-test rows are labelled "fixture counts, replaced by refresh" and are not inserted into the database. There is no fixture flag in the app.
  - Expo SDK 58 documents `react-native-webview` for web content and does not ship a YouTube player. Native playback loads YouTube's embed in that WebView. Web uses the same embed in an iframe, because that package has no web build. Watch on YouTube uses `expo-linking` and the https watch URL. The app does not download the video.
  - Stale YouTube counts, older than 30 days, are left out of Browse before sorting. A missing count is treated the same way. Save counts come from `video_save_counts` and are zero until favorites exist.
  - Maestro was not run. The happy path is covered by the catalog unit tests and the screen test that finds Watch on YouTube.
- Known issues:
  - Run `supabase/migrations/0001_profiles.sql` if it is not applied yet, then `supabase/migrations/0002_catalog.sql`, then `supabase/tests/catalog_rls.sql`. Until 0002 is applied, Browse says the catalog could not be loaded.
  - Adding a video from a YouTube link is the next feature. YouTube and Gemini keys stay in Edge Function secrets.
- Next: Phase 4.2, add by link and refresh, after the YouTube Data API key is in the function secrets. Or add the starter creators in the SQL editor so Browse has real videos before that.

How to test on a phone: pull main, run `pnpm expo start`, and scan the QR code with Expo Go. Open Browse. With no published videos, it says "No videos are published yet." The three sort controls are on the screen. After you insert a published video, its creator, a fresh `video_metrics` row, and confirmed tags, leave and reopen Browse, then open the video and tap Watch on YouTube.
