# AGENTS.md: Architect@Work visitor app demo

Instructions for AI coding agents (Claude Code, Codex, Cursor, …) and human contributors. Read this file and [`DESIGN.md`](DESIGN.md) before changing anything. [`README.md`](README.md) explains *why* the project looks the way it does.

## 1. What this project is

A **clickable visual prototype** of the Architect@Work (A@W) visitor app. It will be shown to the client in a presentation, running live on an iPhone in **Expo Go**. It is not a production app: it has no backend, no accounts and no persistence.

Its job is to show, convincingly and honestly, how real A@W content (the Frankfurt 2026 innovations export) feels inside the wireframed flows.

Non-negotiables, in priority order:

1. **It must run in Expo Go on iPhone.** Any change that breaks Expo Go breaks the demo.
2. **No invented product facts.** Every piece of content comes from the Excel export, or it is visibly marked as an example.
3. **It looks like A@W.** Follow the brand rules in `DESIGN.md`.
4. **Every visible control works.** A demo with dead buttons loses the room.

## 2. Stack

| | |
|---|---|
| Runtime | Expo SDK 58, React Native 0.88, React 19.3 |
| Routing | Expo Router (file-based, native `Stack`, no tabs) |
| Language | TypeScript, `strict: true` |
| Compiler | React Compiler is on, so don't add `useMemo`/`useCallback` just for performance |
| Graphics | `react-native-svg` for icons, the particle cloud and the venue map |
| Images | `expo-image` (remote, cached) |
| Animation | React Native `Animated` with `useNativeDriver: true`. Reanimated is intentionally **not** installed |
| Haptics | `expo-haptics`, always through the `tap()` helper |
| Data | Static JSON generated from Excel by a Python script |

## 3. Commands

```bash
npm install                    # once
npx expo start                 # dev server; scan the QR code with the iPhone camera → Expo Go
npx expo start --tunnel        # when phone and Mac are not on the same network
npx expo start --web           # quick browser preview (haptics are no-ops there)

npm run check                  # = tsc --noEmit && expo lint   ← must pass before you say "done"
npx expo-doctor                # dependency / config sanity check

npm run import-data            # = python3 scripts/import-excel.py (needs: pip install openpyxl)
npx expo install <pkg>         # the ONLY way to add a dependency
```

## 4. Project structure

```
.
├── AGENTS.md                 ← you are here (rules for agents and contributors)
├── DESIGN.md                 ← design system: brand, tokens, components, screen decisions
├── README.md                 ← what it is, how to run it, the choices we made and why
├── app.json                  ← Expo config (dark UI, portrait, iPhone only, splash, icon)
├── package.json              ← scripts: start, check, typecheck, lint, import-data
├── tsconfig.json             ← strict TS + path aliases  @/* → src/*
├── eslint.config.js          ← eslint-config-expo (includes React Compiler rules)
├── assets/images/            ← icon, splash-icon, favicon (A/@W symbol)
├── data/source/
│   ├── innovations.xlsx      ← THE source of truth for all content (committed)
│   └── brandbook-2024.pdf    ← brand guidelines, local only (git-ignored, client material)
├── scripts/
│   └── import-excel.py       ← xlsx → src/data/innovations.json
└── src/
    ├── app/                  ← routes only (Expo Router); one file = one screen
    │   ├── _layout.tsx       ← root Stack, dark theme, AppStateProvider
    │   ├── index.tsx         ← Home: particle cloud + subcategory tags
    │   ├── materials/
    │   │   ├── index.tsx     ← Material list: search, filters, cards
    │   │   └── [id].tsx      ← Material detail
    │   └── stand/
    │       └── [stand].tsx   ← Stand finder: venue map + route steps
    ├── components/           ← reusable UI, kebab-case file names
    │   ├── ui.tsx            ← primitives: AppText, Icon, Logo, IconButton, Chip, Tag, Button,
    │   │                       ExampleBadge, Placeholder, Chevrons
    │   ├── material-card.tsx ← list card
    │   ├── particle-field.tsx← home visual
    │   └── iso-map.tsx       ← isometric / 2D venue map SVG renderer
    ├── data/
    │   ├── innovations.json  ← GENERATED, never edit by hand
    │   ├── index.ts          ← types, categories, O(1) lookup maps, search, edition
    │   └── venue.ts          ← illustrative 2-hall floor plan, booth mapping & standRouteInfo()
    ├── state/
    │   └── app-state.tsx     ← single context: language, pins, result order, toast; tap()
    └── theme.ts              ← ALL design tokens: colors, materialColors, mapColors, fontFamily, space, type, touch
```

### Where new code goes

| You are adding… | Put it in… |
|---|---|
| A new screen | `src/app/…` as a route file. Register non-default animations in `_layout.tsx` |
| A primitive (text, button, badge, icon) | `src/components/ui.tsx` |
| A bigger, self-contained component | its own `src/components/<kebab-name>.tsx` |
| A data helper (filter, lookup, derived count) | `src/data/index.ts` |
| Cross-screen state | `src/state/app-state.tsx` (keep it to one context) |
| A colour, size, spacing or font value | `src/theme.ts`, then reference the token |
| A new icon | the `icons` map in `ui.tsx`, with its stroke path taken from the Figma icon set |

Keep `src/app/` route files free of reusable components. If a piece of UI is used twice, or it is a primitive, move it to `src/components/`.

### Naming

- Files: `kebab-case.tsx`. Route files follow Expo Router syntax (`[id].tsx`, `_layout.tsx`).
- Components: `PascalCase` named exports. Route screens use a `default export`.
- Imports: use the `@/` alias for anything outside the current folder (`@/components/ui`, `@/data`, `@/theme`).
- Data stays in English keys; localized strings use `Localized = { en, de }`.

## 5. Content rules (the most important section)

**Never invent product facts.** Exhibitors, titles, descriptions, categories, subcategories, stand numbers, images and Scan & Pin links come **only** from `data/source/innovations.xlsx`, through `src/data/innovations.json`.

- Don't write sample products, fix truncated titles, translate missing texts, or "improve" descriptions. Truncated source titles (for example "…ANTI-GLARE CON") are shown as exported.
- Don't edit `innovations.json` by hand. Change the Excel file (or the import script) and run `npm run import-data`.
- Anything shown that is **not** in the source must be visibly marked:
  - whole areas (the venue map) → `<ExampleBadge label="…" />` (dashed outline)
  - inline values (hall, aisle, zone, distance, walking time) → `<Placeholder>…</Placeholder>` (orange `[brackets]`)
- Known non-source content today: the floor plan, booth positions, hall numbers, aisle and zone names, route steps, distance and minutes. All of it lives in `src/data/venue.ts`, `src/components/iso-map.tsx`, and `src/app/stand/[stand].tsx`, and all of it is marked.
- UI copy (button labels, empty states, the home intro line) may be written freely, but must not state facts about products or exhibitors.
- Pinning is **simulated** (local state plus a toast). The real per-exhibitor link is kept as `pinUrl`. In docs and commit messages, describe it as simulated, not as integrated.

### The data pipeline

`scripts/import-excel.py` reads the first sheet of the Excel file and matches columns **by header name**:

| Excel header | JSON field |
|---|---|
| `Exposant` | `exhibitor` |
| `Standnummer` | `stand` (int) |
| `Scan & Pin QR` | `pinUrl` (`https://` added if missing) |
| `TitelEN` / `TitelDE` | `title.en` / `title.de` |
| `OmschrijvingEN` / `OmschrijvingDE` | `description.en` / `.de` |
| `CategorieEN` / `CategorieDE` | `category.en` / `.de` |
| `SubcategorieEN` / `SubcategorieDE` | `subcategory.en` / `.de` |
| `Afbeeldingen` | `images[]` (comma-separated, `http://` → `https://`) |

It collapses whitespace, skips rows without `TitelEN`, and drops exact duplicates (same exhibitor + title + description; the current export has 10). IDs are `"<stand>-<row index>"`, so they stay stable as long as the export order does.

Images are hot-linked from `https://exhibitorgate.com/...`. Don't download them into the repo.

The four product groups (`categories` in `src/data/index.ts`) are matched on the exact `CategorieEN` string. If a new export introduces a new group, add it there and give it a `materialColors` token. Otherwise `categoryOf()` silently falls back to the first group.

## 6. Code rules

### Expo Go compatibility
- Add dependencies only with `npx expo install`, so versions match SDK 58.
- **Only add libraries that Expo Go already bundles.** No custom native modules, no config plugins that need a dev build, no `expo prebuild`. If in doubt, check that the package is listed in the Expo SDK docs, and test it on a device in Expo Go.
- `/ios` and `/android` are git-ignored and must never be generated for this project.

### Styling
- Use `src/theme.ts` for every colour, font size, spacing and hit size. `npm run check` won't catch a hardcoded hex value, so reviewers will.
- Text always goes through `<AppText variant="…">`, never a bare `<Text>` with ad-hoc styles. The one exception is the toast in `app-state.tsx`, which spreads a `type` token.
- Use `StyleSheet.create` at the bottom of the file. Inline styles are fine for one-off layout values (`{ flex: 1 }`, `marginTop`).
- Shapes are **sharp** (no `borderRadius`), except the documented exceptions in `DESIGN.md`.
- The accent colour is rare. See DESIGN.md for the exact list of places it may appear.
- Every tap target is at least 44 pt (`touch`), or uses `hitSlop` to reach that.

### Interaction
- Every visible control must do something. If a feature can't really work, make it simulate convincingly (as the pin and route steps do) instead of leaving a dead button.
- Fire haptics through `tap()` / `tap('success')` from `@/state/app-state`. It is a no-op on web, where `expo-haptics` would throw.
- Back buttons use `router.canGoBack() ? router.back() : router.replace(<parent>)`, so deep links never strand the user.
- Give controls `accessibilityRole` and a label when the visible content is only an icon.

### React / React Compiler
- Hold `Animated.Value`s in `useState(() => new Animated.Value(x))[0]`, **not** `useRef(...).current`, because the `react-hooks/refs` lint rule rejects reading refs during render.
- Mutable non-render values (timers, gesture bookkeeping) may live in `useRef`, as long as they are read only in handlers and effects.
- Use `useNativeDriver: true` for opacity and transform animations.
- In RN 0.88, type ScrollView refs as `useRef<ScrollViewInstance>(null)` (import `ScrollViewInstance` from `react-native`).
- To reset a screen's local state when its route param changes, key the inner view by the id. `materials/[id].tsx` does `<MaterialDetailView key={item.id} … />`.

### State & Performance
- All cross-screen state lives in the single `AppStateProvider`: `lang`, `pinned`, `results` (the ordered ids of the last list, which drives Previous/Next on the detail screen) and `toast()`.
- Keep `togglePin` reference-stable (via `pinnedRef`) so pinning a card only re-renders that card in `FlatList`, not every mounted row.
- Static lookups (`byId`, `atStand`, `categoryOf`, `subcategoriesOf`, translations, search haystacks) are pre-indexed in `src/data/index.ts` at module load for O(1) access; keep new lookups O(1) where they run inside list cards or search.
- Nothing is persisted. Don't add AsyncStorage or other persistence; a fresh reload is part of the demo script.

## 7. Definition of done

Before you report a change as finished:

1. `npm run check` passes, with zero TypeScript errors and zero lint errors.
2. `npx expo-doctor` passes after any dependency change.
3. The change works in Expo Go on an iPhone, or at minimum `npx expo export --platform ios` bundles. Say which one you verified.
4. There are no new hardcoded colours or sizes outside `theme.ts`.
5. All new non-source content is marked with `ExampleBadge` or `Placeholder`.
6. If you changed structure, rules or design decisions, `AGENTS.md`, `DESIGN.md` and `README.md` are updated to match.

## 8. Git

- Branch `main`, public repo on GitHub (`IanBakeland/ArchitectDemoAppWireframes`).
- Write small, focused commits using Conventional Commits (`feat:`, `fix:`, `refactor:`, `perf:`, `docs:`, `chore:`), e.g. `refactor: extract venue floor plan and routing model from iso-map`.
- **Never commit** `data/source/brandbook-2024.pdf` or any other client brand or confidential material. The Excel export is committed on purpose.
- Don't commit `.env*`, `/ios`, `/android`, `.expo/` or `node_modules/`.
