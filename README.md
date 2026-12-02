# Architect@Work: visitor app demo

A clickable **Expo / React Native** prototype of the Architect@Work (A@W) visitor app. It is built from the Figma page **"07 · Wireframes → prototyped wireframes"** and filled with the real innovations export of **A@W Frankfurt 2026**: 214 innovations from 142 exhibitors, in 4 product groups and 25 subcategories.

It exists to show the client, on a real iPhone, how their actual content feels inside the wireframed flows. It has no backend: all content comes from `src/data/innovations.json`, which is generated from the Excel file.

| | |
|---|---|
| **Run it** | `npm install` → `npx expo start` → scan the QR code with Expo Go |
| **Rules for contributors and AI agents** | [`AGENTS.md`](AGENTS.md) |
| **Design system** | [`DESIGN.md`](DESIGN.md) |

## Run it on an iPhone

```bash
npm install
npx expo start          # scan the QR code with the iPhone camera → opens in Expo Go
```

The phone and the Mac need to be on the same network. If they aren't, use `npx expo start --tunnel`. To preview in a browser, use `npx expo start --web`.

## Screens

| Route | Screen | What you can do |
|---|---|---|
| `/` | **Home** | A particle cloud where every particle belongs to a real innovation. Tap a subcategory tag to open it, or tap the arrow for all innovations |
| `/materials` | **Material list** | Search, filter by group and subcategory, pin from the card |
| `/materials/[id]` | **Material detail** | Image carousel, EN/DE switch, "Pin this material", "Find it at stand", more at the same stand, previous/next through your results |
| `/stand/[stand]` | **Stand finder** | 3D/2D venue map with pan and zoom, plus step-by-step "Show me the way" |

## Scripts

```bash
npm start               # expo start
npm run check           # typecheck + lint (run before every commit)
npm run typecheck       # tsc --noEmit
npm run lint            # expo lint
npm run import-data     # regenerate src/data/innovations.json from the Excel export
```

## Update the data

1. Replace `data/source/innovations.xlsx` with a new export that has the same column headers.
2. Run `pip install openpyxl` once, then `npm run import-data`.
3. The script rewrites `src/data/innovations.json` and prints how many rows it imported and how many exact duplicates it skipped (the current export has 10).

For a different edition, also change `colors.accent` in `src/theme.ts` to that country's colour. The city and year are read from the data automatically.

## Project structure

```
src/
├── app/            routes (Expo Router): index, materials/index, materials/[id], stand/[stand]
├── components/     ui.tsx (primitives), material-card, particle-field, iso-map
├── data/           innovations.json (generated) + index.ts (types, helpers, search)
├── state/          app-state.tsx (language, pins, result order, toast)
└── theme.ts        all design tokens
scripts/            import-excel.py
data/source/        innovations.xlsx (the content source)
```

[`AGENTS.md`](AGENTS.md#4-project-structure) has the full annotated tree.

## Choices and why

### Platform and tooling
- **Expo Go instead of a custom build.** The demo has to be on a phone in a meeting with no App Store or TestFlight round trip. That rules out any library with native code Expo Go doesn't ship, and it is why the dependency list is short.
- **Expo Router with a plain native `Stack`, no tabs.** The wireframes describe one linear flow (cloud → list → detail → stand), not sections. Real routes also make deep links and the back button behave.
- **React Native `Animated` instead of Reanimated.** Every animation here is a fade, a translate or a scale, which the built-in API runs on the native thread. One fewer dependency to keep compatible.
- **`react-native-svg` for all graphics.** Icons, the particle cloud and the isometric map are all vector, sharp at any zoom, and need no image assets.
- **No custom fonts.** The brand typeface is Helvetica, which iOS already has as Helvetica Neue, so there is no font loading and no flash.
- **TypeScript strict and the React Compiler.** These catch mistakes early and remove manual memoization. `npm run check` is the gate.

### Data
- **Excel → JSON at build time, not at runtime.** The app reads a static, typed JSON file, so it works offline in the venue and the client's export stays the single source of truth. A small Python script (`openpyxl`) does the conversion and matches columns by header name, so reordered columns don't break it.
- **Images are hot-linked** from `exhibitorgate.com` over HTTPS (the export uses `http://`, which the script rewrites) and cached by `expo-image`. The repo stays small and the images are always the exhibitor's own.
- **No persistence.** Pins and the language reset on reload, so every demo starts clean.

### Design
- **A dark UI.** The styleboard describes the A@W hall as dark, with black stands and spotlights, and asks the app to carry that atmosphere.
- **Black and white with one orange accent.** The brand uses one country colour per edition. This is Frankfurt, so Germany orange, used only where it means something. See [`DESIGN.md`](DESIGN.md#edition-accent).
- **Material colours only as small markers.** Each product group has a colour (Le Corbusier mapping from the styleboard), shown as dots and thin bars so it never competes with product photography.
- **Sharp rectangles, no shadows.** These follow the brand's typographic, card-based style.

### Honesty about what isn't in the data
- **Never invent product facts.** Every exhibitor, title, text, category, stand and image comes from the export. Truncated source titles are shown as they are.
- **Illustrative content is visibly marked.** Use a dashed `ExampleBadge` for areas and orange `[brackets]` for values. That way the client can always see what is real.

## Limitations and missing source material

- **Venue plan.** The export has stand numbers (1–176) but no floor plan or booth coordinates. The stand finder draws a two-hall A@W-style plan: Hall 1, a T-shaped transit bridge with the entrance and installation, and Hall 2 with a bar and seminar room. It maps stands onto booth blocks deterministically (1–105 → Hall 1, 106+ → Hall 2). Hall, aisle, zone, distance, walking time and route steps are therefore illustrative. They are marked with a dashed badge and orange `[brackets]`. With a real floor plan (booth coordinates per stand), only `src/components/iso-map.tsx` needs to change.
- **Scan & Pin.** The export contains one Scan & Pin link per *exhibitor*, not per product. Pinning is simulated in the app (local state and a confirmation toast). The real link is kept in the data as `pinUrl` for a future integration.
- **Language.** The wireframe shows EN | NL, but the export contains EN and DE, so the switch is EN | DE. Only content is translated; the interface labels stay in English.
- **Country of origin** (a wireframe annotation) is not in the export, so it isn't shown.
- **Truncated titles.** Some titles are cut off in the source (for example "…ANTI-GLARE CON") and are shown exactly as exported.
- **Brand book.** The A@W brand guidelines PDF is client material. It is kept locally in `data/source/` but git-ignored, so it is not part of this public repository.

## License

No license is granted. The code is published for viewing; A@W brand, content and images belong to their respective owners.
