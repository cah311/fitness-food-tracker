# Protein Meal Planner — specification

Saved 30 November 2026 from the 29 November 2026 chat reports. This is the build reference: the product request, the filled-in App Brief, `BUILD_PLAN.md`, `AGENTS.md`, the 26 November 2026 progress notes, and the Phase 1 code, written as one specification.

The conversation transcript and the research command log are not in this file. They recorded how the decisions were reached. They are not extra requirements.

If this file and `BUILD_PLAN.md` disagree about a locked rule, `BUILD_PLAN.md` wins. If they disagree about a product decision recorded in `PROGRESS.md`, `PROGRESS.md` wins until both are updated.

Several journey diagrams in the source PDF were images. Where an image's text layer repeated an earlier chart, this file keeps the written rule and omits the duplicate image.

| Marker | Meaning |
| --- | --- |
| Built | Exists on branch `cursor/phase-1-scaffold-b300` |
| Decided | Locked by the build plan or the progress notes. Do not change it inside a phase |
| Planned | The design later phases will build. Not in the app yet |
| Default | A planned choice that can still be changed before the phase that implements it |

Phase 1 is built. Phases 2, 3, 4, 5, 6, and 8 are not started. Phase 7 is skipped because the product does not charge money. The working title is Protein Meal Planner. The final store name and bundle ids are chosen in Phase 6.

## How to read this

1. Part A is the product: who it is for, what version 1 does, and the rules that narrowed the original request.
2. Part B is the system: stack, files, data, security, and secrets.
3. Part C is every member and curator journey.
4. Part D is how the work is run: branches, tests, coding rules, curator runbooks, and release.
5. Part E is every phase, in order, down to screens, tables, functions, tests, and the definition of done.
6. Part F is what is deliberately later, the open questions, and a glossary.

## Part A — Product

### A1. The original request, and where each part went

The product started as this request: a fitness meal app for high-protein eating. It asks whether the person wants one meal, a day, or a week. It asks what ingredients they have. It asks which cuisine they want (American, Italian, Asian, dessert, and similar) or it picks for them. It then shows options for each meal. Those options are cooking videos from YouTube, Facebook, TikTok, Instagram, X, and similar platforms. The videos are curated from health-conscious creators added by hand. The list is ranked first by views and likes or favorites, and later by reactions collected from comments. Videos are categorized by base ingredient, cuisine, and dish, for example chicken, Indian, and butter chicken. Members can favorite videos and sort that catalog the same way. Over time the favorites become a meal-prep outline: what they already have and what they need to buy. Videos play in the app and also on the native platform so the creator keeps the credit, the view, and the revenue. A transcript is turned into a blog-style ingredient list and step-by-step method, generated once and saved on that video. Later, members can search for and add other videos, and the team will add more too. Every video lists macros.

| Request | What version 1 does with it |
| --- | --- |
| High-protein, fitness meal planning | The whole product. Macros are shown with protein visible. The app does not prescribe medical diets |
| One meal, a day, or a week | Plan tab. Default slots are in A7 |
| Ingredients on hand | Second planner question, and the subtraction step in Prep |
| Cuisine, or the app picks | Third planner question. "Pick for me" means no cuisine filter |
| American, Italian, Asian, dessert | Required starter cuisines. Curators can add more as tags. They are data, not hard-coded forever |
| A list of options per meal | One ranked list per slot |
| Many social platforms | Version 1 plays YouTube only. The video row has a platform field so other platforms can be added later without a new database |
| Creators added by hand | Curators only. Members cannot add videos in version 1 |
| Rank by views and likes | Sort by YouTube's view count, then YouTube's like count. Not a blended score. See A5 |
| Rank by favorites | A separate sort, labelled as saves inside this app |
| Rank by comments later | After version 1, and only from reactions collected in this app, unless YouTube gives permission to use its comments |
| Tags: ingredient, cuisine, dish | Three tag kinds. The butter-chicken example is the canonical one |
| Favorites and the same sorting | Favorites tab |
| Prep outline from favorites | Prep tab: cook outline plus grocery list |
| Play in the app and on the original platform | Official YouTube player, plus "Watch on YouTube" |
| Transcript into a written recipe | Gemini reads the public YouTube link. The app does not download captions. The result is saved once per video |
| Macros on every video | Shown after the recipe is published. Stated by the creator, or labelled "Estimate" |
| Members search and add videos later | Out of version 1. Catalog search inside our own directory is included. Searching YouTube, or pasting an arbitrary link as a member, is not |

### A2. Product definition

High-protein meal planning for people who train. The person says what is in the kitchen and what they feel like eating. The app returns creator cooking videos that fit, each with a written recipe and a macro breakdown. The video plays inside the app and can also open on YouTube, so the creator keeps the view.

Mobile is the product: iOS and Android. The web build is the same app, plus the curator tools.

The app is not a calorie tracker, a workout log, a grocery store, or a social network. It does not sell food. It does not host video files.

| Job | Done when |
| --- | --- |
| Decide what to cook next | They have picked a video for the slot they asked about |
| Cook from a video without rewinding for the ingredients | The written recipe is on the same screen as the player |
| Know the protein | Macros are on that screen, and the source of the numbers is labelled |
| Keep the videos they will cook again | The video is in Favorites |
| Shop once for several meals | Prep lists what is missing |

Non-goals for version 1:

- Diagnosing nutrition needs, injuries, or medical conditions.
- Hitting a personal gram target such as "180 g of protein today". The app shows the macros of each video. It does not yet total a day against a goal. A day total of the chosen videos' protein is included in the plan review, because that is arithmetic on our saved numbers, not a coaching product.
- Logging what they ate after cooking.
- Barcode scanning.
- Payments, ads, or push notifications.
- Direct messages, comments, or follows between members.
- Downloading videos for offline playback.

### A3. People and permissions

```mermaid
flowchart TB
  subgraph people ["People"]
    Visitor["Signed-out visitor"]
    Member["Member"]
    Curator["Curator"]
    Owner["Project owner"]
  end
  Visitor -->|"sign up"| Member
  Member -->|"role set in the database, never from the app UI"| Curator
  Owner -->|"holds accounts and keys"| Stores["Supabase, Expo, Apple, Google, YouTube, Gemini"]
```

| Action | Visitor | Member | Curator |
| --- | --- | --- | --- |
| Open Plan, answer the questions, pick videos for this session | Yes | Yes | Yes |
| Browse published videos, filter, sort, play, open on YouTube | Yes | Yes | Yes |
| Read a published recipe and its macros | Yes | Yes | Yes |
| Search titles, creators, and tags inside this catalog | Yes | Yes | Yes |
| Favorite a video | No. Sent to sign in | Yes | Yes |
| Save a plan | No. Sent to sign in | Yes | Yes |
| Open Prep from favorites or a saved plan | Can preview from the current session only | Yes | Yes |
| See another person's favorites or plans | No | No | No |
| Add a creator or a video | No | No | Yes |
| Confirm tags and publish | No | No | Yes |
| See drafts and failed generations | No | No | Yes |
| Delete their own account | No | Yes, from Phase 6 | Yes, from Phase 6 |
| Change their own role to curator | No | No | No |

The first curator is inserted with SQL by the owner. There is no "make me a curator" button. A curator is a member with `profiles.role = curator`.

### A4. Version 1 boundary

In version 1:

1. Plan one meal, a day, or a week, then choose a ranked video for each slot.
2. Browse the curated directory by ingredient, cuisine, and dish, and by a catalog search box.
3. Watch in the app or on YouTube, and follow the written recipe and macros.
4. Favorite videos and sort favorites the same way as Browse.
5. Build a prep outline and a grocery list from favorites or from a saved plan.

Accounts exist. Browsing and planning work signed out. Favorites and saved plans require an account. Email and food preferences are the only personal data. Food preferences means the pantry list and the cuisine choices stored on a plan, plus an optional note on the profile. That is not medical data.

Out of version 1:

- Playback of TikTok, Instagram, Facebook, or X.
- Members adding videos, or searching those platforms from inside the app.
- A ranking computed from YouTube comments.
- In-app comment threads.
- Payments and subscriptions. Phase 7 is not built.
- Push notifications.
- A separate marketing site. One Expo app is the phone app and the website.

### A5. Platform rules that changed the request

These are decided. Re-read the live YouTube, Google, Apple, and Play policies before Phase 6 and again before Phase 8.

**Views and likes.** YouTube's API policies forbid calculating a score that factors in likes, total views, or any other API data. Counts stored by the app must be refreshed at least every 30 days.

Decided behavior:

- Filter with our own tags.
- Order by the stored view count, highest first.
- Break ties with the stored like count.
- Do not add those numbers together, multiply them, or weight them.
- Refresh on a schedule. The default interval is 7 days, which is inside the 30-day limit.
- If a count is older than 30 days because refresh has been failing, that video drops out of member lists until a refresh succeeds. Curators still see it, flagged stale.

**Saves.** In-app favorites are our data, not YouTube's. "Most saved" is a separate control with its own label. It is never mixed into the view-count order.

A third control, "Best match for what you have", orders by how many of the person's ingredient chips match the video's ingredient tags, then by title. It uses our tags only. It appears on the planner results and on Browse when a pantry list is present. It does not use view or like counts.

**Comments.** A score made from YouTube comments needs YouTube's permission. Version 1 does not read comment threads. Reactions inside this app are a later table, and they will also be a separate labelled sort, not a YouTube score.

**Recipes.** YouTube does not give transcripts for videos this project does not own, and scraping captions is against its policies. Gemini accepts a public YouTube link. The edge function sends that link, stores the structured recipe once, and shows the saved copy after that. Gemini's YouTube-link input is a preview feature. Price and limits can change. If Gemini cannot read the video, the function stores a failure. It does not invent a recipe from the title.

Macros use the creator's numbers when the video states them. Otherwise they are an estimate, and the screen says "Estimate".

**Other platforms.** Embeds can be free. View and like counts for someone else's video on TikTok, Instagram, Facebook, or X generally need the owner, a business approval, or a paid API, and those platforms do not give us transcripts. They are not in version 1. `videos.platform` is required from the first video migration so a later PR can add a platform without rewriting the catalog.

### A6. App Brief

| Item | Value |
| --- | --- |
| Name | Protein Meal Planner, until Phase 6 |
| Pitch | High-protein meal planning for people who train: say what is in the kitchen and what you feel like eating, and get the best creator cooking videos, each with a written recipe and macros |
| Primary platform | iOS and Android |
| Web | The same app, plus curator tools |
| Accounts | Yes |
| Payments | No |
| Push | No |
| Sensitive data | No. Email and food preferences only. The security rules in Part B still apply |
| Out of scope | Non-YouTube video, member-submitted search of other platforms, ranking from comments |

### A7. Planner defaults

Change these before Phase 4 if they are wrong. After Phase 4 they are a product change, not a tweak.

| Question | Default |
| --- | --- |
| How much | One meal, one day, or one week |
| One meal | A single slot titled "This meal" |
| One day | Breakfast, lunch, dinner, in that order |
| One week | Those three meals for seven days, 21 slots. The week starts today on the device calendar, Monday-labelled by the device locale's weekday name. Order is day, then breakfast, lunch, dinner |
| Pantry | Free-text chips. Matching rules are in A10 |
| Cuisine | Filter to one cuisine tag, or "Pick for me" |
| Starter cuisines | American, Italian, Asian, Dessert. Curators add Indian, Mexican, and anything else as tags when those videos exist. Asian is a cuisine tag of its own. A video can also be tagged Indian or Japanese if the curator wants the narrower label. The planner filter matches the tag the person picked, not its cousins |
| Result | The person picks exactly one published video per slot. They can leave a slot empty and come back |
| Saving | Signed-in members can save. Visitors keep the plan in memory for the session only |
| Protein total | The review screen adds protein grams across the chosen videos and labels the sum "From the videos you picked". It does not compare the sum to a target |

**Worked example.** Alex wants dinner tonight, has chicken and rice, and wants Indian.

1. Scope: one meal.
2. Pantry: chicken, rice.
3. Cuisine: Indian.
4. The catalog contains three published videos tagged Indian:
   - Butter chicken. Tags: chicken, Indian, butter chicken. Views 2,000,000. Likes 50,000. Also tagged rice.
   - Chana masala. Tags: chickpeas, Indian, chana masala. Views 3,000,000. Likes 90,000.
   - Chicken biryani. Tags: chicken, rice, Indian, biryani. Views 2,000,000. Likes 70,000.
5. Chana masala drops out because Alex named ingredients and it matches none of them.
6. Remaining order by views, then likes: chicken biryani, then butter chicken. They have the same view count, and biryani has more likes, so biryani is first.
7. The "Best match" control, if Alex taps it, puts biryani first because it matches both chips, then butter chicken.
8. Alex picks biryani. The screen shows the player, the method, and the macros.
9. Alex is signed out, taps Save, signs in, and the plan is stored.

### A8. Information architecture

```mermaid
flowchart TB
  App["Protein Meal Planner"] --> Plan["Plan"]
  App --> Browse["Browse"]
  App --> Fav["Favorites"]
  App --> Prep["Prep"]
  App --> Settings["Settings"]
  Plan --> Questions["Questions"]
  Plan --> Results["One list per slot"]
  Plan --> Review["Review and save"]
  Browse --> Filters["Ingredient, cuisine, dish, search"]
  Browse --> Video["Video"]
  Fav --> Video
  Results --> Video
  Video --> Player["In-app YouTube player"]
  Video --> Out["Watch on YouTube"]
  Video --> Recipe["Ingredients, steps, macros"]
  Video --> Heart["Favorite"]
  Prep --> Outline["Cook outline"]
  Prep --> Grocery["Grocery list"]
  Settings --> Account["Sign in, sign out, delete account"]
  Settings --> Appearance["Light or dark"]
  Curator["Curator tools, web"] --> Drafts["Draft queue"]
  Curator --> Add["Add by link"]
```

Phase 1 ships Home and Settings only. Phase 2 introduces Plan, Browse, Favorites, Prep, and Settings. Home is removed as a tab in Phase 2. Plan is the first tab. The Phase 1 Home sentence moves to the empty state of Plan until real planning exists.

| URL | Screen |
| --- | --- |
| `proteinmealplanner://plan` | Plan |
| `proteinmealplanner://browse` | Browse |
| `proteinmealplanner://videos/<id>` | Video |
| `proteinmealplanner://favorites` | Favorites |
| `proteinmealplanner://prep` | Prep |
| `proteinmealplanner://settings` | Settings |
| `proteinmealplanner://sign-in` | Sign in |

The scheme `proteinmealplanner` is already set in `app.config.ts`.

### A9. Screen catalog

Every async screen has loading, empty, error, and ready states. Copy below is the planned product copy. Phase 2 can tighten wording. It should not change the meaning.

**Plan**

| State | What the member sees |
| --- | --- |
| Questions | Three steps, with Back. Progress shows step 1 of 3, 2 of 3, 3 of 3 |
| No catalog yet | "No videos are published yet." No fake cards |
| No matches | "Nothing in the catalog fits these ingredients and this cuisine." Actions: clear cuisine, clear pantry, or pick for me |
| Results | Slot title, then cards. Each card: dish, creator, cuisine, protein grams, "From the creator" or "Estimate", view count labelled "Views on YouTube" |
| Review | Slots, picks, protein sum, Save |
| Saved | "Plan saved." Link to Prep |
| Visitor taps Save | Sign-in sheet. After success, return to Review and save. Cancel leaves the session plan in place |
| Loading | LoadingState, not a blank screen |
| Error | "The catalog could not be loaded." Retry |

**Browse**

| State | What the member sees |
| --- | --- |
| Ready | Filter chips and the list or grid |
| Empty catalog | "No videos are published yet." |
| Empty filter | "No videos match." Clear filters |
| Search | Matches title, creator name, and tag name inside this database only. The field placeholder is "Search this catalog" |
| Error | Retry |

**Video**

| State | What the member sees |
| --- | --- |
| Ready | Player, Watch on YouTube, tags, favorite, recipe |
| Recipe missing | Player and tags still show. Recipe area says "The written recipe is not up yet." |
| Unavailable | "This video is no longer available on YouTube." Player hidden. Favorite can still be removed |
| Error | Retry |

**Favorites**

| State | What the member sees |
| --- | --- |
| Visitor | "Sign in to save videos and see them here." Sign in |
| Member, none | "You have not saved a video yet." Browse |
| Member, list | Same filters and sorts as Browse |
| Error | Retry |

**Prep**

| State | What the member sees |
| --- | --- |
| Nothing to prep | "Save a plan or a video first." |
| Outline | Recipe title, creator, steps, in slot order |
| Grocery | Lines still needed. Checked lines stay checked on this device |
| Recipe not ready | The video is named under "Left out, no written recipe yet" |
| Error | Retry |

**Auth**

| Screen | Fields and result |
| --- | --- |
| Sign up | Email, password, confirm password. Creates the auth user and the profile |
| Sign in | Email, password |
| Forgot password | Email. Always shows "If an account exists, a reset message is on its way." Does not reveal whether the email is registered |
| Failure | The provider's message when it is safe, otherwise "That email or password did not work." |

**Settings**

| Row | Behavior |
| --- | --- |
| Appearance | System, light, or dark |
| Account | Email when signed in, or a sign-in button |
| Sign out | Clears this device's session |
| Delete account | Phase 6. Confirms with the password, then deletes |
| Legal | Privacy policy and terms, Phase 6 |
| About | App version from `app.config.ts` |

**Curator, web**

| Screen | Behavior |
| --- | --- |
| Add by link | One URL field. Submit creates a draft |
| Draft queue | Drafts, failures, and stale videos |
| Review | Player, generated recipe, suggested tags, Publish |
| Not a curator | The not-found screen. The app does not advertise the URL |

**Chrome that already exists**

| Screen | Built copy |
| --- | --- |
| Home | "Protein Meal Planner" and a sentence that planning, the directory, and recipes are on the way |
| Settings | "Account and preferences will live here." |
| Sign in | "Accounts arrive in a later update. You will be able to save favorites and meal plans." |
| Not found | "That page is not in the app." Link: "Back to home" |

### A10. Matching, ranking, and the grocery list

```mermaid
flowchart TD
  Chip["Ingredient chip"] --> Norm["Lowercase, trim, collapse spaces"]
  Tag["Ingredient tag"] --> NormT["Lowercase name, plus aliases"]
  Norm --> Test{"Equal, or chip contains the tag as a whole word, or an alias hits?"}
  NormT --> Test
  Test -->|Yes| Hit["This video matches this chip"]
  Test -->|No| Miss["No match on this chip"]
```

Rules:

- A cuisine filter is exact on the cuisine tag the person selected.
- If the pantry list is empty, cuisine is the only filter. "Pick for me" with an empty pantry returns the published catalog.
- If the pantry list is not empty, a video must match at least one chip.
- Dish tags are not a planner filter. They are how cards are titled when a dish tag exists. If a video has several dish tags, the curator marks one as the display dish.
- Matching never calls Gemini. It uses saved tags only.

```mermaid
flowchart TD
  Set["Videos that passed the filters"] --> Choice{"Which control is selected?"}
  Choice -->|"Views on YouTube"| V["Sort by view count descending"]
  V --> L["Tie-break by like count descending"]
  L --> T["Tie-break by title A to Z"]
  Choice -->|"Most saved"| S["Sort by favorite count descending"]
  S --> T2["Tie-break by title A to Z"]
  Choice -->|"Best match for what you have"| M["Sort by number of matched chips descending"]
  M --> T3["Tie-break by title A to Z"]
```

The view-count control does not look at saves. The save control does not look at views. The match control does not look at views. Stale metrics, older than 30 days, are excluded before any of these sorts.

Counts on the card are labelled "Views on YouTube" and "Likes on YouTube" and include the fetch date in a caption when it is more than a day old: "Counts from 12 Nov".

```mermaid
flowchart TD
  Source{"Source"} -->|Saved plan| Slots["Chosen videos in slot order"]
  Source -->|All favorites| Favs["Favorite videos, title order, grouped by the display protein tag"]
  Source -->|This session only| Session["Unsaved picks, slot order"]
  Slots --> Ready{"Published recipe?"}
  Favs --> Ready
  Session --> Ready
  Ready -->|No| Aside["List under Left out"]
  Ready -->|Yes| Lines["Take ingredient lines"]
  Lines --> Pantry{"Name matches a pantry chip by the A10 rule?"}
  Pantry -->|Yes| Drop["Omit from the buy list"]
  Pantry -->|No| Keep["Keep the line"]
  Keep --> Merge{"Same name and same unit text?"}
  Merge -->|Yes| Combine["Show once, with both quantities written out"]
  Merge -->|No| Separate["Keep separate lines"]
```

Version 1 does not convert cups to grams. Two lines that might be the same food but use different units stay as two lines, so the list never shows a false total. The person checks lines off locally. Checks are not synced in version 1. The outline repeats the saved steps. It does not rewrite them into a new recipe.

## Part B — System

### B1. Locked stack

Do not substitute without asking. Versions below are what Phase 1 installed.

| Layer | Choice | Installed |
| --- | --- | --- |
| Language | TypeScript, strict | TypeScript 6 |
| App | Expo, latest SDK that Expo Go runs, plus Expo Router | Expo 58.1, Expo Router 58, React Native 0.88.1, React 19.3 |
| Styling | NativeWind and Tailwind | NativeWind 4.2.7, Tailwind 3.4.17 |
| Server cache | TanStack Query | 5.108. Queries retry twice |
| Global UI state | Zustand, only when a feature needs it | Not installed yet. Add it in the phase that needs it, and say why in that PR |
| Forms | React Hook Form and Zod | Not installed yet. Add them in Phase 3 for auth and reuse them in Phase 4 |
| Backend | Supabase: Postgres, Auth, Storage, Edge Functions | Client library 2.119 is installed. No project is connected |
| Ship | EAS Build, EAS Update, EAS Submit | `eas.json` has development, preview, and production. CLI expected >= 16 |
| Unit tests | Jest and React Native Testing Library | Jest 30.5, jest-expo 58, Testing Library 14 |
| End-to-end | Maestro flows from Phase 4 | Not installed |
| Lint and format | ESLint and Prettier | ESLint 9.39, Prettier 3 |
| Packages | pnpm | pnpm 10. Node 22 or newer |
| Production errors | Sentry | Phase 6 |

NativeWind 4.2.7 documents support through Expo SDK 57. This project stays on SDK 58 because that is the SDK current Expo Go runs. Two fixes make the pairing render: `react-native-css-interop` 0.2.7 is a direct dependency, and Tailwind `darkMode` is `class`. If styling breaks on a later SDK, stop and report it. Do not swap the styling library in the same PR.

Rejected unless someone explicitly asks: a Node and Express API with MongoDB. If that ever happens, it lives in `/server` and still obeys the security rules.

```bash
pnpm install
pnpm expo start          # press w for web
pnpm expo start --android
pnpm expo start --ios
pnpm lint
pnpm typecheck
pnpm test
pnpm build               # expo export --platform web, output in dist/
pnpm dlx expo-doctor
pnpm expo install --fix
pnpm exec eas-cli <command>
```

Install anything with native code using `pnpm expo install <package>`, not `pnpm add`.

Before writing Expo, EAS, or React Native APIs, read the major version in `package.json` and the matching docs at `https://docs.expo.dev/versions/v<major>.0.0/`. For anything else, start at `https://docs.expo.dev/llms.txt`. Do not trust memory of Expo APIs.

### B2. Architecture

```mermaid
flowchart LR
  Visitor["Visitor, member, or curator"] --> App["Expo app"]
  App -->|"catalog, favorites, plans, RLS"| DB[("Supabase Postgres")]
  App -->|"sign in"| Auth["Supabase Auth"]
  App -->|"add video, generate recipe, refresh counts, delete account"| Fn["Edge Functions"]
  App -->|"official player"| Player["YouTube player"]
  App -->|"Watch on YouTube"| YTSite["YouTube app or site"]
  Fn -->|"metadata and counts"| YT["YouTube Data API"]
  Fn -->|"public link in, recipe out"| Gemini["Gemini"]
  Fn --> DB
  Cron["Weekly schedule"] --> Fn
```

```mermaid
flowchart TB
  subgraph device ["Device or browser"]
    Routes["app/ thin screens"]
    Features["src/features logic"]
    Query["TanStack Query, retry 2"]
    Routes --> Features --> Query
  end
  subgraph cloud ["Supabase"]
    RLS["Postgres, row-level security on every table"]
    Edge["Edge Functions: Zod, YouTube, Gemini, secrets"]
  end
  Query -->|"anon key"| RLS
  Query -->|"user JWT"| RLS
  Query --> Edge
  Edge --> RLS
```

| Part | May hold | Must never hold |
| --- | --- | --- |
| App binary and bundle | Supabase URL, anon key, the session | YouTube key, Gemini key, service role key |
| Postgres | Catalog, recipes, profiles, favorites, plans | API keys |
| Edge Function secrets | YouTube key, Gemini key, service role key | A copy committed in git |
| Logs | Event names and video ids | Emails, tokens, pantry text, recipe bodies |
| Sentry | Stack traces with personal fields stripped | Tokens, emails, pantry text |

The anon key is public. Row-level security is the lock.

Web output is a single client bundle. The dev server and NativeWind share it. This was changed from the Expo template's server output on purpose. React Compiler and typed routes are on in `app.config.ts`.

### B3. Repository

```mermaid
flowchart TB
  Root["repo root"] --> AppDir["app/ routes"]
  Root --> Src["src/ shared code"]
  Root --> Supa["supabase/"]
  Root --> Tests["tests/"]
  Root --> Assets["assets/"]
  AppDir --> Tabs["(tabs)"]
  AppDir --> Auth["(auth)"]
  Src --> Components["components/"]
  Src --> Features["features/ from Phase 2 and 4"]
  Src --> Lib["lib/"]
  Src --> Schemas["schemas/ from Phase 3"]
  Src --> Theme["theme/"]
  Supa --> Mig["migrations/"]
  Supa --> Fn["functions/"]
  Supa --> Seed["seed.sql"]
```

Rules:

- A file in `app/` is a route. Screens stay thin.
- Logic, hooks, and feature UI live in `src/features/<feature>/`.
- Import shared code with `@/`, which maps to `src/`. `@/assets/*` maps to `assets/*`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Style with NativeWind `className`. Tokens live in `src/theme/`.
- Platform-specific code uses `.ios.tsx`, `.android.tsx`, and `.web.tsx`.
- Do not create or edit `ios/` or `android/` by hand. Native behavior goes in `app.config.ts` and config plugins.
- Named exports, except route files, which Expo Router requires as default exports.
- `PascalCase.tsx` for components. `camelCase.ts` for hooks and utilities.
- No `any`. Types for data come from Zod via `z.infer<typeof Schema>`.
- Functional components and hooks only.
- Files stay under about 250 lines.
- A new dependency is explained in the PR.
- No monorepo tooling unless a separate marketing site is explicitly requested.

**Built file inventory**

| Path | What it is |
| --- | --- |
| `AGENTS.md` | Pointer to the build plan, Expo doc rule, commands, layout, secrets |
| `BUILD_PLAN.md` | Source of truth for how to build |
| `PROGRESS.md` | Handoff log. Phase 1 entry is written |
| `README.md` | How to run the app |
| `app.config.ts` | Name, slug `protein-meal-planner`, version 1.0.0, portrait, scheme, icons, web single bundle, splash, typed routes, React Compiler. `extra.supabaseConfigured` is a boolean, not the key |
| `eas.json` | development (dev client, internal), preview (internal), production (autoIncrement). Submit production profile is empty until Phase 8 fills it |
| `.env.example` | The two public Supabase variables, commented. YouTube and Gemini are named as secrets that do not belong here |
| `app/_layout.tsx` | Gesture handler, safe area, React Query, status bar, stack for `(tabs)` and `(auth)` |
| `app/(tabs)/_layout.tsx` | Native tabs: Home, Settings |
| `app/(tabs)/index.tsx` | Home placeholder |
| `app/(tabs)/settings.tsx` | Settings placeholder |
| `app/(auth)/_layout.tsx` | Auth stack |
| `app/(auth)/sign-in.tsx` | Sign-in placeholder |
| `app/+not-found.tsx` | Not-found screen with a home link |
| `src/components/Screen.tsx` | Safe-area screen, centered, white, horizontal padding 24 |
| `src/lib/supabase.ts` | Lazy client. Throws if URL or anon key is missing. Nothing in Phase 1 calls it |
| `src/lib/queryClient.ts` | Query client, retry 2 |
| `src/lib/platform.ts` | `isWeb`, `isNative` |
| `src/theme/tokens.ts` | background `#ffffff`, text `#171717`, textMuted `#525252`. Dark mode is Phase 2 |
| `src/global.css` | Tailwind entry, consumed by Metro through NativeWind |
| `supabase/seed.sql` | Comment only: seed arrives with the directory |
| `supabase/migrations/` | Empty |
| `supabase/functions/` | Empty |
| `tests/unit/home-screen.test.tsx` | Asserts the Home title renders |
| `tests/jest.d.ts` | Jest types |
| `jest.config.js` | jest-expo, `passWithNoTests: false`, `@/` mapper |
| `babel.config.js`, `metro.config.js`, `tailwind.config.js` | Expo plus NativeWind. Dark mode class |
| `assets/` | Default Expo icon, splash, favicon, adaptive icon |

**Planned feature folders**

| Folder | Phase |
| --- | --- |
| `src/features/plan/` | 4.4 |
| `src/features/browse/` | 4.1 |
| `src/features/video/` | 4.1, recipe UI in 4.3 |
| `src/features/favorites/` | 4.5 |
| `src/features/prep/` | 4.6 |
| `src/features/auth/` | 3 |
| `src/features/settings/` | 2 shell, 3 and 6 behavior |
| `src/features/curator/` | 4.2 and 4.3 |
| `src/schemas/` | Starting in Phase 3 |
| `tests/e2e/` | Maestro, starting in Phase 4 |

### B4. Data dictionary

Nothing here is migrated. Phase 3 creates `profiles`. Phase 4 adds the rest in the order in Part E. Every table has row-level security enabled in the same migration that creates it.

```mermaid
erDiagram
  profiles ||--o{ favorites : saves
  profiles ||--o{ plans : owns
  creators ||--o{ videos : makes
  videos ||--o| recipes : has
  videos ||--|| video_metrics : "current counts"
  videos }o--o{ tags : tagged
  tags ||--o{ tag_aliases : aliases
  plans ||--|{ plan_slots : contains
  plan_slots }o--o| videos : chooses
  videos ||--o{ generation_jobs : "recipe attempts"
```

**profiles**

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid, primary key | Equals `auth.users.id` |
| display_name | text | Optional. Default empty |
| role | text | `member` or `curator`. Default `member`. Check constraint |
| created_at | timestamptz | Default now |
| updated_at | timestamptz | Set on update |

**creators**

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid | |
| name | text | Required |
| platform | text | `youtube` in version 1. Check constraint can start with youtube only, then widen later |
| channel_url | text | Public channel page |
| external_channel_id | text | YouTube channel id, unique where not null |
| created_at | timestamptz | |

**videos**

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid | Our id. Used in routes |
| creator_id | uuid | Foreign key |
| platform | text | `youtube` |
| external_id | text | 11-character YouTube id. Unique with platform |
| title | text | From YouTube at add time. Refresh may update it |
| thumbnail_url | text | |
| duration_seconds | integer | Nullable if YouTube omits it |
| status | text | `draft`, `published`, `unavailable` |
| unavailable_reason | text | Nullable |
| published_at | timestamptz | Nullable until publish |
| created_at | timestamptz | |

**video_metrics**

| Column | Type | Notes |
| --- | --- | --- |
| video_id | uuid, primary key | One current row |
| view_count | bigint | YouTube's number |
| like_count | bigint | YouTube's number. Nullable if YouTube hides likes |
| fetched_at | timestamptz | Age of the counts |
| last_error | text | Nullable. Last refresh failure, no secrets |

History of old counts is not kept in version 1.

**tags**

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid | |
| kind | text | `ingredient`, `cuisine`, `dish` |
| name | text | Unique per kind, stored lowercase |
| is_display_dish | boolean | Only meaningful on dish tags that a video marks. See `video_tags` |

**tag_aliases**

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid | |
| tag_id | uuid | |
| alias | text | Lowercase. Example: tag chicken, alias "chicken breast" |

**video_tags**

| Column | Type | Notes |
| --- | --- | --- |
| video_id | uuid | |
| tag_id | uuid | |
| is_display | boolean | At most one display dish per video |
| confirmed | boolean | False while it is only a Gemini suggestion |

Primary key `(video_id, tag_id)`.

**recipes**

| Column | Type | Notes |
| --- | --- | --- |
| video_id | uuid, primary key | One current recipe |
| status | text | `draft` or `published` |
| ingredients | jsonb | Array of `{ name, text }` |
| steps | jsonb | Array of `{ order, text }` |
| calories | numeric, nullable | |
| protein_g | numeric, nullable | |
| carbs_g | numeric, nullable | |
| fat_g | numeric, nullable | |
| macro_source | text | `stated` or `estimated` |
| macro_note | text | Short curator-visible note, optional |
| generated_at | timestamptz | |
| model | text | Model id used, so a later change is explainable |

**generation_jobs**

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid | |
| video_id | uuid | |
| status | text | `running`, `succeeded`, `failed` |
| error | text | Safe message. No key material |
| created_at | timestamptz | |

**favorites**

| Column | Type | Notes |
| --- | --- | --- |
| user_id | uuid | |
| video_id | uuid | |
| created_at | timestamptz | |

Primary key `(user_id, video_id)`.

**plans**

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid | |
| user_id | uuid | |
| scope | text | `meal`, `day`, `week` |
| pantry | text array | The chips |
| cuisine_tag_id | uuid, nullable | Null means pick for me |
| starts_on | date | The device's local start date |
| created_at | timestamptz | |

**plan_slots**

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid | |
| plan_id | uuid | |
| position | integer | 0-based order |
| label | text | "This meal", "Breakfast", "Wednesday lunch" |
| video_id | uuid, nullable | Empty until chosen |

Unique `(plan_id, position)`.

**Indexes, planned**

- `videos (platform, external_id)` unique.
- `videos (status)`.
- `video_metrics (fetched_at)`.
- `video_tags (tag_id)`.
- `favorites (video_id)` so the public save count can be counted without listing users.
- `plans (user_id, created_at desc)`.
- `plan_slots (plan_id, position)`.

**Seed shape.** `supabase/seed.sql` gains, in the directory PR, a handful of real creators the owner names. If the owner asks for a proposed list, the proposal is a PR comment, not a silent insert of random channels. Seeded videos are drafts until a curator publishes them, except a single fixture video used by unit tests, which is marked test-only and excluded from production seed.

### B5. Row-level security

```mermaid
flowchart TD
  Q["Query"] --> Table{"Which table?"}
  Table -->|"published catalog"| Pub{"status is published and tags are confirmed?"}
  Pub -->|Yes| AllowRead["Anyone, including anon, can read"]
  Pub -->|No| Cur{"JWT role is curator?"}
  Cur -->|Yes| AllowCur["Read and write drafts"]
  Cur -->|No| Deny["No row"]
  Table -->|"profiles, favorites, plans, plan_slots"| Own{"auth.uid equals user id?"}
  Own -->|Yes| AllowOwn["Read and write"]
  Own -->|No| Deny
```

| Table | Select | Insert | Update | Delete |
| --- | --- | --- | --- | --- |
| profiles | Own row | Own row, id must equal `auth.uid()`, role forced to member | Own row, and the update cannot change role | Own row, used by account deletion |
| creators, videos, tags, tag_aliases, video_tags, recipes, video_metrics, generation_jobs | Published catalog is public. Drafts, failures, and metrics errors are curator-only | Curator | Curator | Curator |
| favorites | Own rows | Own rows | Not needed | Own rows |
| plans, plan_slots | Own rows | Own rows | Own rows | Own rows |

Public "most saved" is a count, not a list of user ids. Implement it as a view that groups favorites by `video_id` and exposes only `video_id` and `save_count`. Grant select on that view to anon and authenticated. Do not grant select on the base `favorites` table to anyone but the owner.

The service role, used inside edge functions, bypasses RLS. Functions must still check the caller's JWT and role before they write. A function that refreshes counts is invoked by the scheduler with the service role and does not accept a member's video id as permission to publish.

Every policy has a test. The test signs in as user A and user B and proves B cannot read A's favorites, plans, or profile. Curator checks use a `private.is_curator()` SQL function that reads `profiles.role` for `auth.uid()`, so policies do not copy that logic in twenty places.

### B6. Edge functions

All functions live in `supabase/functions/`. All inputs are parsed with Zod. All errors returned to the app are short and contain no key material and no upstream response body.

| Function | Caller | Input | Output | External call |
| --- | --- | --- | --- | --- |
| `add-video` | Curator JWT | `{ url }` | Draft video id | YouTube Data API |
| `generate-recipe` | Curator JWT | `{ videoId }` | Job id, then the draft recipe | Gemini |
| `publish-video` | Curator JWT | `{ videoId, tagIds, displayDishTagId }` | Published video | None |
| `refresh-metrics` | Scheduler, service role | None from the public internet | Counts updated, failures listed | YouTube Data API |
| `delete-account` | Member JWT, Phase 6 | `{ password }` confirmed via re-auth | Account gone | Supabase Auth admin API |

**add-video.** Accept only:

- `https://www.youtube.com/watch?v=<11>`
- `https://youtube.com/watch?v=<11>`
- `https://youtu.be/<11>`
- `https://www.youtube.com/shorts/<11>`

Reject playlists that have no video id, channel URLs, mobile junk that does not yield an id, and any non-YouTube host. Store the id, not the raw URL. If the id already exists, return a conflict and the existing video id.

Fetch title, channel id, channel title, thumbnail, duration, view count, like count. Create the creator row if that channel is new. Create the video as draft. Upsert metrics with `fetched_at = now()`.

**generate-recipe.** Send Gemini the public watch URL only, plus a request for JSON in the recipe shape. Refuse to send the API key anywhere but Google's endpoint. On success, replace the draft recipe and insert unconfirmed tag suggestions. On failure, mark the job failed and leave any previous draft untouched. Do not generate from the title when the video cannot be read.

**publish-video.** Requires at least one confirmed ingredient tag, one confirmed cuisine tag, and one display dish tag. Requires a draft recipe. Sets video published, recipe published, and tag rows confirmed. Members can see it after this returns.

**refresh-metrics.** Select rows with `fetched_at` older than 7 days, plus rows whose last attempt failed. Skip rows refreshed successfully inside 7 days. Update counts and `fetched_at`. If YouTube says the video is gone, set unavailable and do not delete favorites. If the call fails, keep the old counts, set `last_error`, and try again next run. Cap each run so a quota failure cannot loop forever: one batch, then stop. Record the batch size in the function log as a count of ids, not titles.

**delete-account.** Re-authenticate. Delete `plan_slots`, `plans`, `favorites`, and `profiles` for that user. Delete the auth user. Do not delete videos.

| Call | Client |
| --- | --- |
| Auth | Supabase Auth |
| Read published catalog | Supabase client, anon or user JWT |
| Read and write own favorites and plans | Supabase client, user JWT |
| Curator mutations and generation | Edge functions |
| YouTube playback | YouTube's player, using the video id |
| Open on YouTube | `https://www.youtube.com/watch?v=<id>` via the system linker |

### B7. Environment and secrets

| Name | Where the value lives | When it is required |
| --- | --- | --- |
| `EXPO_PUBLIC_SUPABASE_URL` | `.env` locally, Cursor cloud env, EAS env | Phase 3 |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Same | Phase 3 |
| `YOUTUBE_API_KEY` | Supabase function secrets only | Phase 4.2 |
| `GEMINI_API_KEY` | Supabase function secrets only | Phase 4.3 |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase function secrets only. Supabase injects this for functions | Phase 4.2 |
| Supabase access token and database password | Owner's machine or cloud secrets, only if the agent applies migrations | Phase 3, optional |

Every new variable is added to `.env.example` with a comment. Secrets are described there as "not set in this file". They never get the `EXPO_PUBLIC_` prefix. `app.config.ts` must not copy secret values into `extra`.

Phase 1 runs with both public variables empty. `getSupabaseClient()` throws a clear error if called early. No Phase 1 screen calls it.

### B8. Security rules on every phase

- Row-level security on every table, with a test per policy.
- Members touch their own rows. The published catalog is the exception that is world-readable.
- Zod on the client and again in the function.
- Native tokens in `expo-secure-store`. Web uses the Supabase browser session.
- No personal data, tokens, or pantry text in logs.
- Third-party APIs only from edge functions.
- No secrets in git. `dist/`, `.expo/`, and coverage are ignored.
- Account deletion before the store release.
- Privacy policy and terms link to YouTube's terms and Google's privacy policy.
- Curator is not a self-serve role.
- Password reset does not reveal whether an email exists.
- Favorite counts never include user ids.

### B9. Accessibility and presentation

- Every touchable has `accessibilityLabel`.
- Minimum target 44 by 44 points. The not-found link already uses a 44-point minimum height.
- Screen titles use `accessibilityRole="header"`.
- "Estimate" is a word, not only a color.
- Sort controls say which ordering is active.
- Focus order on web follows the visual order.
- English only in version 1.
- Portrait on phones. Web may be wide. Phase 5 handles width.
- Light and dark from Phase 2. Phase 1 is light only: white background, near-black text, muted gray secondary text.
- Splash background is `#208AEF`. Android adaptive icon background is `#E6F4FE`.

## Part C — Journeys

The navigation chart in A8 is the map for these journeys. The notes below are the rules that were written in prose next to each journey diagram.

### C1. Who can do what, as a flow

See A3. Visitors can plan and browse. Saving a favorite or a plan sends them to sign in.

### C2. Plan, including failures

Back on step 2 or 3 keeps the answers already given. Changing step 1 after picks exist asks "Start this plan over?" because the slot list changes shape. Screen copy for empty, error, and the visitor save gate is in A9.

### C3. How slots are built

21 slots for a week. Positions are contiguous integers from 0. Labels are generated on the device so the weekday matches the device calendar, then stored as text on save so a later locale change does not rewrite history. Defaults are in A7.

### C4. Browse and watch

The player does not receive a downloaded media file. "Watch on YouTube" does not pass through our server. Ingredient checks on the recipe are stored on the device only.

### C5. Favorite gate

A visitor who taps favorite is sent to sign in. After success, the save completes, or they cancel. See A3 and A9.

### C6. Prep

Sources, the left-out list, and the grocery rules are the chart and rules in A10.

### C7. Video lifecycle

Members see Published only. Favorites of an Unavailable video remain and render the unavailable state. Deleting a video is curator-only and blocked while favorites exist, unless the curator confirms. The default is to mark unavailable, not to delete.

### C8. Recipe lifecycle

A failed job does not blank a previously published recipe. Regeneration of a published video moves the video back to draft until the curator publishes again, so members do not see a half-updated method. The curator button must say: "Unpublishes until you confirm."

### C9. Account lifecycle

Sign-out does not delete favorites. Deletion does. Password reset returns the person to sign in. It does not auto-create a profile. The profile row is created at sign-up. If a legacy auth user has no profile, sign-in creates one with role `member`.

### C10. Curator add and publish

The sequence is `add-video`, then `generate-recipe`, then tag confirmation, then `publish-video`. Details are in B6 and the curator runbook in D6.

### C11. Weekly refresh

`refresh-metrics` runs on the weekly schedule in B6. A person steps in only for the signals in D7.

### C12. Account deletion

Phase 6. Confirmation requires the password. The function deletes that user's plans, favorites, and profile, then the auth user. It does not delete videos. See B6.

### C13. Offline and retry

Version 1 does not queue writes for later. A failed save stays on the review screen until Retry succeeds or the person leaves. Every query error uses ErrorState. Unsaved plans stay in memory.

### C14. Web layout

At 1024px and wider, a sidebar replaces bottom tabs. Under 1024, tabs remain. Curator review on a wide window shows the player, the recipe, and the tag editor together. On a narrow window they stack. Phase 5 builds this.

### C15. Release path

Phase 6's preview build must pass the manual script. Phase 8 submits that quality bar to TestFlight and Play internal testing, then proves an EAS Update can ship without a new native build. The owner submits any public store release.

## Part D — How the work is run

### D1. Phase order

Phase 1, then 2, then 3, then Phase 4 one feature at a time (4.1 through 4.6), then 5, then 6, then 8. Phase 7 is not in the chain.

Do not start a phase until the previous acceptance checks pass. Phase 4 features stay in this order because each one reads data the previous one writes. One feature per pull request.

### D2. The loop for every PR

Branch names in this environment also carry the form `cursor/<name>-b300`. The PR title keeps the build plan's name, such as `phase-1-scaffold`. Never commit directly to `main`.

Commit prefixes: `feat:`, `fix:`, `chore:`, `refactor:`, `test:`, `docs:`.

PR body, every time:

- What changed.
- How to test on a phone, using one option from D4, and what to tap.
- Screenshots if the UI changed.
- New environment variables.
- Anything unfinished.
- Why, if a dependency was added.

`PROGRESS.md` entry, every task:

```
## <date> — <phase / feature>
- Done: ...
- Decisions made: ...
- Known issues: ...
- Next: ...
```

A new session reads `PROGRESS.md` first, then `BUILD_PLAN.md`.

Kickoff prompts, one at a time:

1. Read `BUILD_PLAN.md` and complete Phase 1. Open a PR named `phase-1-scaffold`.
2. Read `BUILD_PLAN.md` and `PROGRESS.md`. Complete Phase 2.
3. Complete Phase 3. The Supabase URL and anon key are in the cloud environment.
4. Complete Phase 4 for feature: `<name>` only. Repeat.
5. Complete Phase 5. Complete Phase 6. Prepare Phase 8 release builds.

### D3. Definition of done

For every task:

- Works on iOS in Expo Go or a development build, on Android, and on web.
- Loading, empty, and error states exist.
- Lint, typecheck, and tests pass.
- No secrets in the diff.
- The PR explains the phone test.
- `PROGRESS.md` is updated.
- New tables have RLS and policy tests.
- New user-facing controls have accessibility labels and 44-point targets.

### D4. Phone testing

The cloud machine's localhost is not on the phone.

| Option | Use when | Steps |
| --- | --- | --- |
| Local run, the default | Every PR | Push. Pull on a computer. `pnpm expo start`. Scan the QR with Expo Go on Android, or the Camera app on iOS. Phone and computer on the same network. On iOS, the terminal and Expo Go use the same Expo account |
| Tunnel | A quick look only | `pnpm expo start --tunnel`. Post the QR or URL. It can fail |
| EAS preview | Phase 6 onward | After merge to `main`, `eas update --branch preview` for JavaScript, or `eas build --profile preview` when native code changed |

There are no phone simulators in the cloud environment. The cloud checks web. The PR states that, and lists the taps for Expo Go.

Once native modules beyond Expo Go's set are added, switch from Expo Go to a development build (`eas build --profile development`). That rule is in `BUILD_PLAN.md` section 4.

### D5. Coding conventions, collected

- TypeScript strict. No `any`.
- Zod is the source of truth for payloads. Infer types from the schema.
- Screens do not call Supabase inline. They call a hook in the feature.
- One Supabase client, from `getSupabaseClient()`.
- One Query client, from `src/lib/queryClient.ts`.
- Do not log the session, the pantry, or function secrets.
- Do not add a second styling system.
- Do not edit generated native projects.
- Keep Expo docs matched to SDK 58 when touching Expo APIs.
- Tests live in `tests/unit` for Jest. Maestro YAML lives in `tests/e2e`.
- `passWithNoTests` stays false.
- Prettier owns formatting. ESLint uses the Expo flat config plus Prettier. `dist`, coverage, `.expo`, and `node_modules` are ignored.

### D6. Curator runbook

Weekly, or whenever new creators are added:

1. Sign in on the web app with a curator account.
2. Paste one public YouTube URL at a time.
3. If the draft shows the wrong channel, stop and fix the creator row before generating.
4. Generate the recipe. Read the steps against the video. Fix tags. Set the display dish.
5. Confirm the macro label. If the video never states numbers, the label must be Estimate.
6. Publish. Open Browse as a signed-out window and confirm the video appears.
7. Leave failures in the queue. Do not publish a failed generation.

When the owner names creators, add the channel first, then only videos from that channel, unless the owner widens the rule.

### D7. Refresh runbook

The schedule runs without a person. A person steps in when:

| Signal | Action |
| --- | --- |
| Curator queue shows stale | Run `refresh-metrics` once by hand. If YouTube returns quota, wait for the quota window. Do not tighten the loop |
| Many videos flip to unavailable | Check whether the API key or the quota changed before assuming the videos were deleted |
| Counts look wrong | Compare one video with the public watch page. If YouTube's page and the API disagree, keep the API number and note it. Do not type over the count |
| A count is older than 30 days | The video is already hidden from members. Refresh it or unpublish it |

### D8. Failure cases the product must handle

| Case | Member-facing result | Curator-facing result |
| --- | --- | --- |
| Supabase down | Error state and Retry on the screen they opened | Same |
| Signed out, taps favorite | Sign-in, then the save completes or they cancel | Same |
| Duplicate YouTube URL | Not shown | "That video is already in the catalog." Link to the row |
| Gemini returns non-JSON | Not shown | Job failed. Previous recipe kept |
| Gemini cannot view the video | Not shown | Failed. No recipe invented from the title |
| YouTube quota | Lists keep the last good counts if those counts are under 30 days | `last_error` set. Batch stops |
| Video taken down | "No longer available." Removed from new plans | status `unavailable` |
| Member deletes account | Signed out, data gone | Catalog untouched |
| Filter matches nothing | Empty state that tells them how to loosen it | None |
| Week plan, app killed before save | Plan is gone. Say so only if they had tapped Save and it failed. A kill before Save is silent | None |
| Not a curator opens the add URL | Not-found page | None |
| Password reset for an unknown email | Generic message | None |

### D9. Legal and store operations

Before Phase 8 the owner has:

- A privacy policy URL.
- A terms URL.
- Both pages link to YouTube's terms and Google's privacy policy.
- A sentence that macros may be estimates and are not medical advice.
- Apple Developer and Google Play accounts.
- An Expo account.
- The final app name and the company slug for `com.<company>.<app>`.

Privacy labels, based on version 1 data actually collected:

| Data | Collected | Shared with |
| --- | --- | --- |
| Email | Yes, for the account | Supabase Auth |
| Food preferences and plans | Yes | Supabase, only under that user's row |
| Favorites | Yes | Supabase, private row. The aggregate count is public without identity |
| Videos watched inside the player | The YouTube player is YouTube's. Say so | YouTube, under YouTube's policy, when they press play |
| Payment data | No | Nobody |
| Advertising identifier | No | Nobody |
| Precise location | No | Nobody |

Sentry, once added, is disclosed as crash diagnostics, with personal fields stripped.

### D10. Test matrix by the end of version 1

| Area | Unit | Policy or function | Maestro |
| --- | --- | --- | --- |
| Home placeholder | Built | | |
| Theme and base components | Phase 2 | | |
| Sign up, sign in, profile | Phase 3 | RLS for profiles | Sign up and land on Plan |
| Filter and sort | Phase 4.1 | | Open a video and the YouTube link |
| Add video URL parsing | Phase 4.2 | Function tests with a fixture, no live key in CI | Curator paste |
| Recipe Zod parse | Phase 4.3 | Reject a bad payload | Generate is manual because it spends API quota |
| Slot builder and match | Phase 4.4 | | One-meal plan |
| Favorites isolation | Phase 4.5 | User A cannot read user B | Save and unsave |
| Grocery subtraction | Phase 4.6 | | One-day plan to grocery list |
| Wide layout | Phase 5 | | Web only, a screenshot in the PR |
| Account deletion | Phase 6 | Rows gone | Delete and confirm sign-in fails |

CI for unit tests does not call YouTube or Gemini. Those tests use recorded fixtures. A manual check after deploy hits the real APIs once.

## Part E — Phases in full

### E1. Phase 1 — Scaffold and tooling

Status: built. PR name: `phase-1-scaffold`. Branch: `cursor/phase-1-scaffold-b300`.

Goal: a runnable app in the build plan's shape, with lint, types, tests, and config. No product features.

What was done:

- Filled the App Brief in `BUILD_PLAN.md`.
- Created the Expo SDK 58 app with pnpm, Expo Router, and strict TypeScript.
- Moved routes from the template's `src/app/` to the root `app/` directory.
- Mapped `@/` to `src/`.
- Added NativeWind 4.2.7 and Tailwind 3.4, with the two SDK 58 fixes recorded in progress notes.
- Added ESLint 9, Prettier, Jest, Testing Library, and a Home screen test.
- Added `app.config.ts`, `eas.json`, `.env.example`, `AGENTS.md`, `README.md`, `PROGRESS.md`.
- Set web to a single bundle.
- Used native tabs, which Expo Go includes and which become a basic tab bar on web.
- Left Supabase, YouTube, and Gemini unconnected on purpose.

| Check | Result |
| --- | --- |
| `pnpm lint` | Required and run for the phase |
| `pnpm test` | Home title renders |
| Web dev server | Home renders |
| iOS and Android simulators | Not available in the cloud. Expo Go steps belong in the PR |
| Placeholder Home | Built |

Known limits recorded with the phase:

- No phone simulators in that environment.
- Calling `getSupabaseClient()` before the env vars throws. No screen calls it.
- NativeWind's documented support ends at SDK 57. The project stays on 58 with the two fixes. Do not "upgrade" styling away from NativeWind to silence that gap.

### E2. Phase 2 — Design system and navigation

Status: not started. Next.

Goal: one visual system, and a tab for every core action, before any real data.

Expand `src/theme/tokens.ts` and point Tailwind `theme.extend` at those values.

| Token | Light | Dark |
| --- | --- | --- |
| Background | `#ffffff` already | A near-black, decided in the PR and written into the token file |
| Surface | A step off the background, for cards | A step off the dark background |
| Text | `#171717` already | Near-white |
| Muted text | `#525252` already | A gray that still meets contrast for body text |
| Border | A light neutral | A dark neutral |
| Accent | One color, used for primary buttons and links | The same hue, checked for contrast |
| Danger | One color, used for delete and for errors | Checked for contrast |

Spacing scale: 4, 8, 12, 16, 24, 32. Screen horizontal padding stays 24, which `Screen` already applies. Radius: one value for cards and inputs. Hit target: 44.

Dark mode is a class on the root, because Tailwind is `darkMode: 'class'`. Settings offers System, Light, and Dark. System follows the device. The choice is stored on the device. Phase 2 does not sync it to a profile.

`Screen` stops forcing every child into a centered column. It becomes a safe-area frame. Centered empty states are a property of `EmptyState`, not of every screen. This is a deliberate change from the Phase 1 placeholder.

| Component | Required behavior | Test |
| --- | --- | --- |
| Button | Primary and secondary, disabled, pressed, label prop, accessibility label | Renders the label, disabled does not fire |
| Input | Label, value, error text, 44-point height | Shows the error |
| Card | Title slot and body | Renders children |
| EmptyState | Title, sentence, optional action | Renders the title |
| LoadingState | Announces busy | Renders |
| ErrorState | Message and Retry | Retry fires |

`Screen` gets a test that it renders children.

Replace Home and Settings-only navigation.

| Tab | Route file | Placeholder |
| --- | --- | --- |
| Plan | `app/(tabs)/plan.tsx` | Says planning will ask how much, what is on hand, and which cuisine |
| Browse | `app/(tabs)/browse.tsx` | Says this will be the creator directory |
| Favorites | `app/(tabs)/favorites.tsx` | Says saving needs an account |
| Prep | `app/(tabs)/prep.tsx` | Says a grocery list will come from saved videos |
| Settings | `app/(tabs)/settings.tsx` | Appearance control works. Account rows are visible and disabled, with "In a later update" |

Delete the Home tab. Update the Home test so it covers Plan's title instead, or keep a unit test on `Screen` plus one tab. `passWithNoTests` stays false, so at least one test remains.

Icons use the same native-tab SF Symbol and Material mapping the Phase 1 tabs use.

Done when:

- All five tabs render on web and in Expo Go.
- Light, dark, and system each render.
- The component tests pass.
- Lint and typecheck pass.
- `PROGRESS.md` records the accent color and whether any placeholder copy changed.
- The PR lists the taps: open each tab, toggle appearance, rotate nothing because orientation is portrait, and on web narrow the window.

Out of this phase: no Supabase calls. No fake video cards that look real. No new dependencies unless a token helper truly needs one.

### E3. Phase 3 — Backend and auth

Status: not started. Needs a Supabase project.

Goal: the same person can sign up on a phone and sign in on the web. The database exists, locked down, before feature tables.

Owner setup:

1. Create a Supabase project.
2. Put `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` in the cloud environment and in local `.env`.
3. Either run the migrations, or give an access token and database password so they can be applied.
4. Do not create the YouTube or Gemini secrets yet.

Dependencies this phase adds:

- `expo-secure-store`, via `pnpm expo install`.
- `react-hook-form`, `zod`, and the hook-form resolver. The PR says why: auth forms and the shared schema rule.

Client behavior:

- `getSupabaseClient()` is unchanged: one client.
- On native, the auth storage adapter is secure store.
- On web, the default browser storage is used.
- Session restore happens in the root layout before tabs decide whether to show the signed-in email.
- Browse and Plan do not redirect.
- A planned `requireUser()` helper is used later by Favorites save and plan save. This phase builds it and uses it on a temporary "continue" only if needed to prove the redirect. Settings shows the real sign-out.

| Route | Work |
| --- | --- |
| `app/(auth)/sign-in.tsx` | Real form. Replaces the placeholder copy |
| `app/(auth)/sign-up.tsx` | Email, password, confirm |
| `app/(auth)/forgot-password.tsx` | Generic result message |
| Settings | Shows email, sign out, and a disabled Delete row whose copy says Phase 6 |

Validation:

- Email is an email.
- Password meets Supabase's project rule. The form shows the same rule.
- Confirm password must match.
- Errors sit on the fields. A form-level error is the fallback.

Migration `0001_profiles.sql` creates `profiles` as in B4, enables RLS, adds the policies in B5, and adds `private.is_curator()` for later. Sign-up inserts the profile with role `member`. A database trigger on `auth.users` is the preferred insert, so a profile exists even if the client fails after auth succeeds. The trigger sets role `member` and ignores any role passed from the client.

Tests:

- Zod: bad email fails, mismatch fails.
- Policy: user B cannot select user A's profile. The test is SQL or a Supabase test runner, named in the PR. If the cloud cannot run it, the SQL file includes the assertions and the PR says the owner ran them.
- Maestro, if the Expo Go path is ready: sign up, see Plan, sign out. If Maestro is awkward before feature flows, a unit test plus the manual script is acceptable in this phase, and Maestro becomes mandatory in Phase 4. The PR must not pretend a flow ran if it did not.

Done when a person signs up on a phone, signs out, signs in on the web, and sees the same email. Lint, typecheck, and tests pass.

### E4. Phase 4 — six feature PRs

The build plan's loop, every time:

1. Zod schema in `src/schemas/`.
2. Migration and RLS in `supabase/migrations/`.
3. Query hooks in `src/features/<feature>/`.
4. UI with loading, empty, and error.
5. Unit tests, plus one Maestro happy path.

#### E4.1 Directory and playback

Depends on: Phase 3, and a creator list.

Goal: a member can browse seeded published videos, filter them, sort them, play one, and open it on YouTube. No generation yet.

Migration: `creators`, `videos`, `video_metrics`, `tags`, `tag_aliases`, `video_tags`, and the public `video_save_counts` view. Recipes are not in this migration. The video screen hides the recipe block.

Seed: the owner's creators, and enough published videos to prove each filter. If real YouTube ids are not ready, this PR may ship the UI against a fixture flag that is off in production. The PR must say which. Do not invent view counts for real videos. Counts come from the API in the next PR. For this PR, seeded counts are allowed only when the PR labels them "fixture counts, replaced by refresh".

UI:

- Browse replaces its placeholder.
- Video route `app/videos/[id].tsx`.
- Filters for the three tag kinds.
- Search across title, creator, and tag.
- Three sort controls, implemented even if save counts are all zero.
- Cards and the video screen as in A9.
- Player: the official YouTube player component for the SDK, documented from the SDK 58 docs at implementation time, not from memory.
- Watch on YouTube uses `expo-linking` and the https watch URL.

Tests:

- Sort: given three fixtures, views-then-likes returns the order in the Alex example's tie rule.
- Stale metric older than 30 days is excluded.
- Search does not call a network mock of YouTube.
- Maestro: open Browse, open the first video, see the Watch on YouTube control.

Done when filters, both platform sorts, playback, and the outbound link work on iOS, Android, and web.

#### E4.2 Add by link and refresh

Depends on: the YouTube API key in function secrets.

Goal: a curator can paste a link and get a real draft. A schedule can refresh counts.

Work:

- `add-video` and `refresh-metrics` as in B6.
- Curator screens as in A9.
- URL parser unit tests for the four accepted shapes and for rejects: channel URL, playlist-only URL, empty string, a non-YouTube host.
- Duplicate id returns conflict.
- Migration adds no new tables unless `generation_jobs` is wanted early. It can wait for E4.3.
- Scheduler: weekly. Document the cron expression in the PR.
- Hide member lists when `fetched_at` is older than 30 days. This query change belongs here even though the table was created in E4.1.

Done when a real URL becomes a draft with a title that matches YouTube, a duplicate paste fails cleanly, and one manual refresh updates `fetched_at`.

#### E4.3 Recipes and macros

Depends on: the Gemini key.

Goal: a published video can have a saved written recipe and labelled macros.

Work:

- `recipes`, `generation_jobs`.
- `generate-recipe` and `publish-video`.
- Zod for the model output. A test feeds a bad payload and expects failure.
- A test feeds a good payload and expects ingredients, steps, and `macro_source`.
- Curator review UI.
- Member recipe UI: checklist, steps, macros, source label.
- Publish requires ingredient, cuisine, and display dish.
- Regeneration unpublishes until confirm. The button says so.
- No caption scraping. No title-only fallback.

Done when one real video goes from link to published recipe, an estimate is labelled, and the member screen matches the saved JSON.

#### E4.4 Guided planner

Depends on: published videos with tags. Recipes are shown when present but a video without a recipe can still be picked. Prep will warn later.

Goal: the three questions, the slot lists, the review, and save.

Work:

- `plans`, `plan_slots`.
- Pure functions in `src/features/plan/`: `buildSlots`, `matchVideos`, `orderVideos`. Unit tests cover the Alex example, an empty pantry, pick-for-me, a week of 21 labels, and the stale-metric exclusion.
- UI for the three steps, per-slot results, and review.
- Save for members. Gate for visitors.
- Protein sum on review.
- Changing scope after picks prompts to start over.
- Session memory so Back does not wipe chips.
- Maestro: one meal, pick the first result, reach review.

Done when the signed-out one-meal path works, and a signed-in one-day plan survives a reload.

#### E4.5 Favorites

Goal: save and unsave, and browse favorites with the same controls.

Work:

- `favorites` and the save-count view, if the view was not finished in E4.1.
- Heart on the card and on the video screen.
- Gate in C5.
- Favorites tab replaces its placeholder.
- Policy test: A cannot read B.
- Unsave removes only A's row.
- Maestro: sign in, save, see it on Favorites, unsave.

Done when two users are isolated, and the three sorts on Favorites match Browse.

#### E4.6 Prep

Depends on: favorites, recipes, and saved plans.

Goal: an outline and a grocery list.

Work:

- Pure function `buildPrep` tested with: three recipes, one pantry hit that removes a line, two units that must not be merged, one video with no recipe.
- Prep tab: source picker, outline, grocery, left-out.
- Local checkoffs.
- Maestro: open a saved plan and see a grocery line.

Done when the one-day example omits the pantry ingredient and lists the other lines.

### E5. Phase 5 — Web companion polish

Goal: desktop is comfortable, and curator review fits a wide window.

Work:

- At 1024px and wider, sidebar instead of bottom tabs. Same five destinations, same routes.
- Under 1024, tabs remain.
- Video lists become a grid when wide.
- Curator review uses the side-by-side layout.
- `.web.tsx` only where the layout truly diverges. Shared hooks stay shared.
- No camera, haptics, or push to hide in version 1. The PR says that explicitly so the next person does not go looking.
- Keyboard: the search field and the curator URL field are usable without a pointer.

Done when a desktop browser can plan, browse, watch, favorite, and open Prep, and a curator can publish, without horizontal scrolling of the page itself. Screenshots of narrow and wide are in the PR.

### E6. Phase 6 — Production hardening

Goal: a preview build survives a full manual pass on a real device.

| Item | Detail |
| --- | --- |
| Sentry | SDK installed with `pnpm expo install`. DSN is an EAS secret, not committed. `beforeSend` drops email, pantry, and authorization headers |
| Offline copy | Every query error uses ErrorState. Unsaved plans stay in memory. No write queue |
| Name and ids | Final name in `app.config.ts`. Bundle id `com.<company>.<app>` on iOS and Android. Icon and splash replaced. Version still sourced from EAS for production builds |
| Legal links | Settings rows open the privacy policy and the terms. Both documents link to YouTube's terms and Google's privacy policy, and they say macros can be estimates |
| Delete account | `delete-account` function and the Settings row. Confirmation requires the password |
| Preview | `eas build --profile preview` and install |

Manual script:

1. Sign up, sign out, sign in.
2. Browse, filter, play, open on YouTube.
3. Plan one day and save it.
4. Favorite a video and find it.
5. Open Prep and see a grocery line.
6. Airplane mode, see the error, reconnect, retry.
7. Delete the account. Sign-in with that email fails.

Done when that build is on a real device and all seven steps pass. The PR records the device and the OS version. Store submission waits for Phase 8.

### E7. Phase 7 — Payments

Skipped. The Brief says no payments. Do not add RevenueCat. If the Brief changes later, the build plan requires RevenueCat, store billing for digital goods, and server-side entitlement checks. That would be a new decision, not a silent phase.

### E8. Phase 8 — Release

Goal: internal testing tracks have the production build, listings are ready, and a JavaScript fix can ship without a store review.

Preconditions: Phase 6's manual script passed. Expo, Apple, and Google accounts exist. Legal URLs exist. The final name is in the binary.

Steps:

1. Fill `eas.json` submit credentials the way EAS documents for SDK 58. Do not commit store passwords.
2. `eas build --profile production` for iOS and Android.
3. `eas submit` to TestFlight and Play internal testing.
4. Listings: description from the pitch, screenshots from the real UI, privacy labels from D9.
5. Configure the EAS Update production channel.
6. Prove the channel: ship a one-line copy change to a test channel and see it without a new native build.
7. Write the release notes in `PROGRESS.md`, including the build numbers.

Done when both internal tracks have the build, the listing fields are filled, and the Update proof worked.

What still needs a human:

- Accepting Apple and Google agreements.
- Pasting the final marketing description if the owner wants different words from the pitch.
- Promoting an internal build to public review. The agent prepares it. The owner submits the public release.

## Part F — Later, questions, glossary

### F1. After version 1

| Idea | How version 1 avoids painting us into a corner |
| --- | --- |
| TikTok, Instagram, Facebook, X | `platform` on creators and videos. A new PR adds playback and a curator parser. Counts stay null unless a legal API exists, and those videos do not pretend to have YouTube sorts |
| Members add a video | A new role path. Version 1's only writer is the curator function |
| In-app reactions | A new table owned by the member. A new labelled sort. Not folded into views |
| YouTube comment ranking | Not built unless YouTube permits it |
| Protein targets | Would be a profile field and a comparison on the review screen. Not a medical plan |
| Push | A native module and a development build. Out until asked |
| Payments | Phase 7, still skipped |
| Synced grocery checks | A table. Version 1 is local only |
| Offline video | Not planned. Playback is YouTube's |

### F2. Open questions

These do not block Phase 2. They should be answered before the phase that builds them.

| Question | Default if nobody answers | Needed before |
| --- | --- | --- |
| Final app name | Protein Meal Planner | Phase 6 |
| Company slug in the bundle id | Ask again. Do not invent a company name | Phase 6 |
| Week starts today or next Monday | Today, device calendar | Phase 4.4 |
| Starter creators | Owner supplies them, or asks for a proposal | Phase 4.1 |
| Cuisine list beyond American, Italian, Asian, Dessert | Curators add tags as videos are added | Phase 4.1 |
| Should Asian match Indian automatically | No. Exact tag match | Phase 4.4 |
| Refresh every 7 days | Yes | Phase 4.2 |
| Who the first curator is | The owner's account, set with SQL | Phase 4.2 |

### F3. Glossary

| Term | Meaning |
| --- | --- |
| Slot | One meal the person will pick a video for |
| Chip | One ingredient they typed as "on hand" |
| Display dish | The single dish tag used as the card title |
| Draft | A video or recipe members cannot see |
| Stale | Metrics older than 30 days. Hidden from member lists |
| Estimate | Macros the video did not state |
| Save | A favorite row in this app. Not a YouTube like |
| Pick for me | No cuisine filter |
| Catalog search | Search of our rows. Not a search of YouTube |
| Anon key | The public Supabase key. Safe to ship. RLS still applies |
| Service role | The secret key that bypasses RLS. Functions only |

### F4. Chart index

| Chart | Section |
| --- | --- |
| Roles | A3 |
| Navigation | A8 |
| Pantry match | A10 |
| Sort controls | A10 |
| Grocery algorithm | A10 |
| System context | B2 |
| Client and database | B2 |
| Repository | B3 |
| Entity relationship | B4 |
| Row-level security | B5 |
| Secret placement | B7 |
| Auth gate | C1 |
| Plan flow | C2 |
| Slot builder | C3 |
| Browse and watch | C4 |
| Favorite | C5 |
| Prep sources | C6 |
| Video states | C7 |
| Recipe states | C8 |
| Account states | C9 |
| Curator sequence | C10 |
| Refresh job | C11 |
| Account deletion | C12 |
| Offline retry | C13 |
| Web breakpoint | C14 |
| Release path | C15 |
| Phase order | D1 |
| PR loop | D2 |
| Phone test choice | D4 |
| Sign-up across devices | E3 |

### F5. Source notes

This specification folds in:

- The original product request, traced in A1.
- `BUILD_PLAN.md` sections 0 through 11: brief, stack, repository, phases, phone testing, secrets, conventions, git, progress log, security, definition of done, and kickoff prompts.
- `PROGRESS.md` decisions from 26 November 2026, including the YouTube ranking rule, the Gemini recipe path, signed-out browsing, skipped payments, the route layout, native tabs, the single web bundle, and the NativeWind SDK 58 fixes.
- `AGENTS.md` commands and the rule to read Expo docs for the installed SDK.
- The Phase 1 tree: routes, client, tokens, tests, EAS profiles, and the public env example.

It does not claim that Phases 2 through 8 are built.
