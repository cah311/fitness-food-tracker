# Protein Meal Planner

High-protein meal planning for people who train. Say what is in your kitchen and what you feel like eating, and the app will offer creator cooking videos, each with a written recipe and macros.

Mobile (iOS and Android) is the product. The same project also runs in a browser. The name is a working title until the store listing is set.

This repository follows [`BUILD_PLAN.md`](BUILD_PLAN.md). Phase 1 is the scaffold: a Home tab and a Settings tab, with accounts, the video directory, and planning still to come.

## Requirements

- Node.js 22 or newer
- pnpm 10
- [Expo Go](https://expo.dev/go) on a phone, for iOS and Android. This SDK matches the current Expo Go.

## Run it locally

```bash
pnpm install
cp .env.example .env   # optional until Phase 3, which needs a Supabase project
pnpm expo start
```

- Press `w` to open the web app.
- Scan the QR code with Expo Go (Android) or the Camera app (iOS) to open it on a phone. The phone and the computer have to be on the same network. On iOS, sign in to the same Expo account in the terminal and in Expo Go.

## Checks

```bash
pnpm lint
pnpm typecheck
pnpm test
```

## Environment

Client-safe variables are listed in [`.env.example`](.env.example). The YouTube and Gemini keys are secrets and are not part of the app bundle. They will live in Supabase Edge Function secrets when those features are built.
