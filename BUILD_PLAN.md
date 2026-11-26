# BUILD_PLAN.md — Mobile-First App (Expo) + Web Companion

> **For the Cursor cloud agent:** This file is the source of truth for how this project is built.
> Read it in full before starting any task. Work one phase at a time, in order. Do not start a
> phase until the previous phase's acceptance criteria pass. When a decision here conflicts with
> your defaults, follow this file. If something here is ambiguous, stop and ask in the PR
> description rather than guessing.

---

## 0. App Brief (fill this in before Phase 1)

| Item | Answer |
|---|---|
| App name | Protein Meal Planner (working title; final name and bundle IDs are set in Phase 6) |
| One-line pitch | High-protein meal planning for people who train: say what is in your kitchen and what you feel like eating, and get the best creator cooking videos, each with a written recipe and macros |
| Primary platform | iOS + Android (mobile is the main product) |
| Web companion purpose | The same app in a browser, plus the curator tools for adding creators and videos |
| Core user actions (max 5 for v1) | 1. Plan one meal, a day, or a week through guided questions and choose from ranked video options for each meal 2. Browse the curated directory by base ingredient, cuisine, and dish 3. Watch a video in the app or on its original platform, and follow its written recipe and macros 4. Favorite videos and browse favorites with the same sorting 5. Get a meal-prep outline from favorites: what you have and what to buy |
| Needs accounts/login? | Yes. Browsing and planning work signed out; favorites and saved plans require an account |
| Needs payments/subscriptions? | No (skip Phase 7) |
| Needs push notifications? | No |
| Handles sensitive data? | No (email and food preferences only; still follow Section 9) |
| Out of scope for v1 | Videos from platforms other than YouTube; users adding or searching for videos themselves; ranking from comments |

---

## 1. Tech Stack (locked — do not substitute without asking)

| Layer | Choice | Why |
|---|---|---|
| Language | TypeScript (strict) | One language everywhere |
| App framework | **Expo (latest SDK) + Expo Router** | One codebase → iOS, Android, and web |
| Styling | NativeWind (Tailwind for React Native) | Same mental model as web Tailwind |
| UI state / data fetching | TanStack Query + Zustand (only if global state is needed) | Caching, retries, offline-friendly |
| Forms + validation | React Hook Form + Zod | Zod schemas shared with backend |
| Backend | **Supabase** (Postgres, Auth, Storage, Edge Functions) | No server to manage; row-level security |
| Builds & releases | **EAS Build, EAS Update, EAS Submit** | Cloud iOS builds without a Mac; OTA updates |
| Testing | Jest + React Native Testing Library; Maestro for E2E flows | |
| Lint/format | ESLint + Prettier | |
| Package manager | pnpm | |
| Error monitoring | Sentry (add in Phase 6) | |

> Alternative backend (only if told to): Node/Express + MongoDB on Render/Railway. If used, the
> API must live in `/server` and follow the same structure rules.

---

## 2. Repository Structure

Single repo, one Expo app that also serves the web companion. Keep it simple — no monorepo
tooling unless a separate web app (e.g. Next.js marketing site) is explicitly requested.

```
/
├── AGENTS.md                  # Short pointer: "Read BUILD_PLAN.md first" + Expo conventions
├── BUILD_PLAN.md              # This file
├── PROGRESS.md                # Agent updates after every task (see Section 8)
├── app.config.ts              # Expo config (reads env vars)
├── eas.json                   # Build profiles: development, preview, production
├── .env.example               # Every env var, no real values
├── app/                       # Expo Router — file = route
│   ├── _layout.tsx            # Root layout: providers (Query, Auth, Theme)
│   ├── (auth)/                # Sign in, sign up, forgot password
│   ├── (tabs)/                # Main mobile tab navigation
│   │   ├── _layout.tsx
│   │   ├── index.tsx          # Home
│   │   └── settings.tsx
│   └── +not-found.tsx
├── src/
│   ├── components/            # Reusable UI (Button, Card, Input, Screen, EmptyState)
│   ├── features/              # One folder per feature: components, hooks, api, types
│   │   └── <feature>/
│   ├── lib/
│   │   ├── supabase.ts        # Single Supabase client
│   │   ├── queryClient.ts
│   │   └── platform.ts        # Platform.OS helpers for web vs native differences
│   ├── hooks/                 # Cross-feature hooks
│   ├── schemas/               # Zod schemas (shared source of truth for data shapes)
│   ├── theme/                 # Colors, spacing, typography tokens
│   └── utils/
├── supabase/
│   ├── migrations/            # SQL migrations — the ONLY way schema changes
│   ├── functions/             # Edge Functions (server-side logic, secrets, 3rd-party APIs)
│   └── seed.sql
├── assets/                    # Icons, splash, fonts
└── tests/
    ├── unit/
    └── e2e/                   # Maestro flows (.yaml)
```

**Rules**
- Screens in `app/` stay thin: layout + calling feature hooks. Logic lives in `src/features/`.
- Platform-specific code uses `.ios.tsx` / `.android.tsx` / `.web.tsx` suffixes, not scattered `if` checks.
- No secret keys in the app bundle. Anything needing a secret goes in a Supabase Edge Function.

---

## 3. Build Phases

Each phase = one branch + one PR. Branch name: `phase-<n>-<short-name>`.

### Phase 1 — Scaffold & Tooling
- `npx create-expo-app@latest` with TypeScript + Expo Router.
- Add NativeWind, ESLint, Prettier, Jest, path aliases (`@/` → `src/`).
- Create the folder structure in Section 2 with placeholder files.
- Create `eas.json` with `development`, `preview`, `production` profiles.
- Create `.env.example`, `AGENTS.md`, `PROGRESS.md`.
- **Done when:** `pnpm lint`, `pnpm test`, and `npx expo start --web` all run clean; app shows a placeholder Home tab.

### Phase 2 — Design System & Navigation
- Theme tokens (colors incl. dark mode, spacing, type scale).
- Base components: `Screen`, `Button`, `Input`, `Card`, `EmptyState`, `LoadingState`, `ErrorState`.
- Tab navigation with placeholder screens for each core action in the App Brief.
- **Done when:** every tab renders on web and in Expo Go; components have basic tests.

### Phase 3 — Backend & Auth
- Supabase project wiring (`src/lib/supabase.ts`), session persisted with secure storage on native.
- Auth screens: sign up, sign in, sign out, forgot password. Protected routes redirect to `(auth)`.
- First migration: `profiles` table linked to `auth.users`, **row-level security ON** for every table.
- **Done when:** a user can sign up on phone, sign out, sign back in on web, and see the same profile.

### Phase 4 — Core Features (repeat per feature)
For each core action in the App Brief, in priority order:
1. Zod schema in `src/schemas/`.
2. Migration + RLS policies in `supabase/migrations/`.
3. API hooks (TanStack Query) in `src/features/<feature>/api`.
4. UI with loading, empty, and error states.
5. Unit tests for logic; one Maestro flow for the happy path.
- **Done when:** the feature works end-to-end on iOS, Android, and web; tests pass.
- One feature per PR. Do not bundle features.

### Phase 5 — Web Companion Polish
- Responsive layouts for wide screens (sidebar instead of tabs on web ≥ 1024px).
- Hide or adapt mobile-only features (camera, haptics, push) on web.
- **Done when:** web version is usable on desktop browser without layout breaks.

### Phase 6 — Production Hardening
- Sentry for crash/error reporting.
- Offline handling + retry messaging; network error states everywhere.
- App icon, splash screen, app name, bundle IDs (`com.<company>.<app>`).
- Privacy policy + terms URLs (required by App Store / Play Store).
- In-app account deletion (Apple requirement if accounts exist).
- **Done when:** a `preview` EAS build installs on a real device and passes a full manual test.

### Phase 7 — Payments (only if App Brief says yes)
- Use **RevenueCat** for in-app subscriptions (Apple/Google require their own billing for digital goods).
- Entitlement checks server-side via Edge Function / webhook.

### Phase 8 — Release
- `eas build --profile production` for both platforms.
- `eas submit` → TestFlight (iOS) and Internal Testing (Android).
- Store listings: screenshots, description, privacy labels.
- Set up EAS Update channels so JS-only fixes ship without a store review.

---

## 4. Testing on a Phone (cloud-agent workflow)

The cloud agent runs on a remote machine, so the phone cannot reach its `localhost`. Use one of:

1. **Default — local run:** Agent pushes branch → developer pulls locally → `npx expo start` → scan QR in Expo Go.
2. **Tunnel from cloud:** Agent runs `npx expo start --tunnel` and posts the QR/URL in its message. Acceptable for quick checks; may be unstable.
3. **EAS preview builds (from Phase 6 on):** On merge to `main`, run `eas update --branch preview` (JS changes) or `eas build --profile preview` (native changes). Install via internal distribution / TestFlight.

Agent must state in every PR **which option** to use to test it and **what to tap** to verify.

> Note: once native modules beyond Expo Go's set are added, switch from Expo Go to a
> **development build** (`eas build --profile development`).

---

## 5. Environment Variables & Secrets

- Client-safe vars use the `EXPO_PUBLIC_` prefix (e.g. `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`).
- Anything else (service role keys, third-party API keys, AI API keys) lives **only** in Supabase Edge Function secrets or EAS secrets — never in the repo or the app bundle.
- Every new var gets added to `.env.example` with a comment.
- Cursor cloud environment: secrets are set in the Cursor cloud agent environment settings, not committed.

---

## 6. Coding Conventions

- Functional components + hooks only. No class components.
- Named exports, except Expo Router route files (default export required).
- File names: `PascalCase.tsx` for components, `camelCase.ts` for hooks/utils.
- No `any`. Infer types from Zod schemas (`z.infer<typeof Schema>`).
- Every async UI has loading, empty, and error states.
- Accessibility: every touchable has `accessibilityLabel`; minimum tap target 44×44.
- Keep files under ~250 lines; split if larger.
- Don't add a new dependency without noting why in the PR.

---

## 7. Git & PR Rules

- Never commit directly to `main`.
- One phase or one feature per PR. Small PRs over big ones.
- PR description must include: what changed, how to test on phone (Section 4), screenshots if UI changed, any new env vars, anything left unfinished.
- All checks (lint, typecheck, tests) must pass before requesting review.
- Commit messages: `feat:`, `fix:`, `chore:`, `refactor:`, `test:`, `docs:`.

---

## 8. PROGRESS.md (agent keeps this updated)

After every task, append:

```
## <date> — <phase / feature>
- Done: ...
- Decisions made: ...
- Known issues: ...
- Next: ...
```

This is how a fresh agent session picks up where the last one left off. Read it before starting.

---

## 9. Security & Data Rules

- Row-level security enabled on **every** table, with a policy test for each.
- Users can only read/write their own rows unless explicitly designed otherwise.
- Validate all input with Zod on both client and Edge Function.
- Store auth tokens with `expo-secure-store` on native.
- Never log personal data, tokens, or financial details.
- Any third-party API calls (AI, banking, payments) go through Edge Functions, never directly from the app.

---

## 10. Definition of Done (every task)

- [ ] Works on iOS (Expo Go or dev build), Android, and web
- [ ] Loading / empty / error states present
- [ ] Lint, typecheck, tests pass
- [ ] No secrets in code
- [ ] PR explains how to test on a phone
- [ ] PROGRESS.md updated

---

## 11. Kickoff Prompts for Cursor Cloud

Use these one at a time, merging each PR before the next.

1. *"Read BUILD_PLAN.md and complete Phase 1. Open a PR named `phase-1-scaffold`."*
2. *"Read BUILD_PLAN.md and PROGRESS.md. Complete Phase 2."*
3. *"Complete Phase 3. I've added the Supabase URL and anon key to the cloud environment secrets."*
4. *"Complete Phase 4 for feature: `<feature name>` only."* (repeat per feature)
5. *"Complete Phase 5."* → *"Complete Phase 6."* → *(Phase 7 if needed)* → *"Prepare Phase 8 release builds."*
