# Architect@Work — Visitor App Demo

A clickable **Expo / React Native** prototype of the Architect@Work (A@W) visitor app, built from the Figma page **"07 · Wireframes → prototyped wireframes"** and populated with the real innovations export of **A@W Frankfurt 2026**: 214 innovations from 142 exhibitors across 4 product groups and 25 subcategories.

| | |
|---|---|
| **Quick start** | `npm install` → `npx expo start` → scan the QR code with Expo Go |
| **Contributor & AI agent guide** | [`AGENTS.md`](AGENTS.md) |
| **Design system & tokens** | [`DESIGN.md`](DESIGN.md) |

---

## 1. Project overview

Architect@Work exhibitions take place in a dark, spotlight-lit hall where architects browse hundreds of curated product innovations. Visitors need a fast, calm way to discover materials by category, inspect product details in English or German, save favourites via Scan & Pin, and find the exhibitor's stand on the venue floor.

This project is a **live, interactive mobile prototype** designed to run directly on an iPhone via **Expo Go** during client presentations. Its purpose is to demonstrate how real A@W exhibition data feels inside the wireframed user flows—without inventing product facts and without requiring a backend server or App Store build.

### Implemented screens

| Route | Screen | What you can do |
|---|---|---|
| `/` | **Home** | Explore a live particle cloud where every particle represents a real innovation. Tap a floating subcategory tag to jump straight to that filter, or tap the bottom arrow to browse all innovations. |
| `/materials` | **Material list** | Search by title, exhibitor, subcategory, description, or stand number; filter by product group and subcategory with live counts; pin items directly from cards. |
| `/materials/[id]` | **Material detail** | Swipe through the hero image carousel, switch between EN and DE content, pin the material, jump to stand wayfinding, browse other innovations at the same stand, and step Previous/Next through your active list. |
| `/stand/[stand]` | **Stand finder** | Pan and zoom an interactive 3D isometric / 2D top-down venue map and step through a 3-leg route from the transit hall installation to the target stand. |

---

## 2. Technology stack

| Layer | Technology | Role & why it is used |
|---|---|---|
| **Language** | TypeScript (`strict: true`) | Catches data-shape and prop mismatches at compile time. |
| **Framework** | Expo SDK 58 + React Native 0.88 + React 19.3 | Runs natively on iPhone via **Expo Go** with zero custom native build setup. |
| **Compiler** | React Compiler (`reactCompiler: true`) | Automatically optimizes component re-renders where safe. |
| **Navigation** | Expo Router (file-based native `Stack`) | Maps `src/app/` files directly to routes, giving native iOS back gestures and working deep links. |
| **Vector graphics** | `react-native-svg` | Renders sharp icons, the 3-layer particle cloud, and the 3D/2D venue map at any zoom level without raster image bloat. |
| **Images** | `expo-image` | Loads and caches exhibitor photography from `exhibitorgate.com` with smooth 250 ms cross-fades. |
| **Animations** | React Native `Animated` (`useNativeDriver: true`) | Drives fades, drift loops, header reveal, and map pan/zoom on the native thread without needing Reanimated. |
| **Haptics** | `expo-haptics` (via `tap()`) | Subtle tactile feedback on filters, navigation, pinning, and arrival (graceful no-op on web). |
| **Data pipeline** | Python 3 + `openpyxl` | Converts the client's Excel export (`data/source/innovations.xlsx`) into static JSON (`src/data/innovations.json`) at build time. |
| **Target hardware** | iPhone (portrait) running Expo Go | Matches the live client demo environment; web preview is also supported for quick desktop checks. |

---

## 3. Architecture overview

The app uses a clean, unidirectional architecture with four clear layers:

```mermaid
flowchart LR
  XLSX["data/source/innovations.xlsx"] -->|"npm run import-data"| JSON["src/data/innovations.json"]
  JSON --> DATA["src/data/index.ts\n(O(1) Maps + search index)"]
  VENUE["src/data/venue.ts\n(floor plan + standRouteInfo)"] --> MAP["src/components/iso-map.tsx"]
  THEME["src/theme.ts\n(tokens + typography)"] --> UI["src/components/*"]
  STATE["src/state/app-state.tsx\n(lang, pinned, results, toast)"] --> SCREENS["src/app/*\n(Expo Router Stack)"]
  DATA --> SCREENS
  VENUE --> SCREENS
  UI --> SCREENS
```

How the layers communicate:

1. **Build-time data pipeline**: `scripts/import-excel.py` parses `data/source/innovations.xlsx`, deduplicates exact duplicate rows, upgrades `http://` image URLs to `https://`, and writes `src/data/innovations.json`.
2. **Pre-indexed data layer (`src/data/index.ts`)**: On app startup, `innovations.json` is indexed once into `Map` structures (`byId`, `atStand`, `categoryOf`, `subcategoriesOf`, German translations, and lowercase search haystacks). All lookups run in O(1) time without per-render allocations.
3. **Venue model (`src/data/venue.ts`)**: Holds the illustrative two-hall floor plan, pre-sorted booth blocks, deterministic stand-to-booth mapping, and cached `standRouteInfo(stand)` geometry—cleanly decoupled from SVG rendering in `src/components/iso-map.tsx`.
4. **Single shared state (`src/state/app-state.tsx`)**: `AppStateProvider` wraps the root `Stack` and manages session-only state (`lang`, `pinned`, `results` order for Previous/Next, and the animated toast). Nothing is persisted to disk so every reload starts clean for a demo.
5. **Routes & UI (`src/app/` and `src/components/`)**: Screens compose shared primitives from `src/components/ui.tsx` and design tokens from `src/theme.ts`.

---

## 4. Project structure

```text
.
├── AGENTS.md                  # Instructions and rules for AI agents & contributors
├── DESIGN.md                  # Design system, brand rules, tokens, screen rationale
├── README.md                  # Project documentation (this file)
├── app.json                   # Expo configuration (dark UI, portrait, splash, icons)
├── package.json               # Dependencies and npm scripts
├── tsconfig.json              # Strict TypeScript config + @/* path alias
├── eslint.config.js           # Expo flat ESLint config (includes React Compiler rules)
├── assets/images/             # App icon, splash icon, favicon (A/@W mark)
├── data/source/
│   ├── innovations.xlsx       # Single source of truth for all exhibition content
│   └── brandbook-2024.pdf     # Client brand guidelines (local only, git-ignored)
├── scripts/
│   └── import-excel.py        # Converts innovations.xlsx → src/data/innovations.json
└── src/
    ├── theme.ts               # All colours, spacing, fontFamily, typography, touch size
    ├── data/
    │   ├── innovations.json   # Generated JSON (never edit by hand)
    │   ├── index.ts           # Types, O(1) lookup maps, search, edition parser
    │   └── venue.ts           # Illustrative 2-hall floor plan, booth mapping & routing
    ├── state/
    │   └── app-state.tsx      # AppStateProvider (lang, pinned, results, toast) + tap()
    ├── components/
    │   ├── ui.tsx             # Primitives: AppText, Icon, Logo, IconButton, Chip, Tag,
    │   │                      #   Button, ExampleBadge, Placeholder, Chevrons
    │   ├── material-card.tsx  # Memoized FlatList card for innovations
    │   ├── particle-field.tsx # Memoized 3-layer SVG particle cloud for Home
    │   └── iso-map.tsx        # Memoized 3D/2D SVG venue map renderer
    └── app/                   # Expo Router screens (1 file = 1 route)
        ├── _layout.tsx        # Root Stack, dark theme, AppStateProvider
        ├── index.tsx          # Home: particle cloud + responsive subcategory tags
        ├── materials/
        │   ├── index.tsx      # Material list: search, filters, FlatList
        │   └── [id].tsx       # Material detail: carousel, EN/DE, pin, stand link
        └── stand/
            └── [stand].tsx    # Stand finder: pan/zoom map + 3-step route sheet
```

**Where new code belongs:**
- New screen → `src/app/<route>.tsx`
- Reusable primitive or icon → `src/components/ui.tsx`
- Larger self-contained component → `src/components/<kebab-name>.tsx`
- Data lookup or filter → `src/data/index.ts` (or `src/data/venue.ts` for floor-plan logic)
- Visual token (colour, spacing, typography) → `src/theme.ts`

---

## 5. Installation

### Prerequisites
- **Node.js** (LTS recommended) and **npm**
- **Expo Go** installed on an iPhone (from the App Store) for on-device demos
- **Python 3** with `openpyxl` *(only needed if you re-import a new Excel file)*

### Setup commands

```bash
git clone https://github.com/IanBakeland/ArchitectDemoAppWireframes.git
cd ArchitectDemoAppWireframes
npm install
```

No `.env` file or API keys are required. All exhibition data is already compiled into `src/data/innovations.json`.

### Updating exhibition data (optional)

If you receive a new A@W Excel export with the same column headers:

```bash
pip install openpyxl          # once
# Replace data/source/innovations.xlsx, then run:
npm run import-data
```

For a different country edition, update `colors.accent` in `src/theme.ts` to match that country's brand colour. The city and year are read automatically from the export's Scan & Pin URLs.

---

## 6. Running the project

```bash
npx expo start                # Start Metro; scan the QR code with the iPhone camera → Expo Go
```

Other launch modes:

```bash
npx expo start --tunnel       # Use when the iPhone and computer are on different Wi-Fi networks
npx expo start --web          # Quick browser preview (haptics become no-ops)
npm run ios                   # Open in the local iOS Simulator (macOS + Xcode)
npm run android               # Open in a local Android Emulator
```

---

## 7. Build and deployment

This project is delivered as an **Expo Go prototype**, not an App Store binary:

- **Demo delivery**: Run `npx expo start` (or `--tunnel`) and open the QR code in Expo Go on iPhone. No native `/ios` or `/android` folders are generated, and no Apple Developer signing is required.
- **Bundle verification**: To verify that the full iOS JavaScript bundle and assets compile cleanly for production:

```bash
npx expo export --platform ios
```

- **Future production deployment**: If the client moves beyond the prototype to a standalone App Store / Google Play release, use **EAS Build** (`eas build --platform ios`) once real backend integrations (Scan & Pin API, real venue floor plan) are added.

---

## 8. Technical decisions

### Choices & alternatives considered

- **Expo Go over a custom dev build**: A client presentation needs instant iteration on a real phone without TestFlight wait times. This constrains dependencies to Expo Go–bundled libraries, which also keeps the dependency footprint minimal and maintainable.
- **Native `Stack` (Expo Router) over tab navigation**: The wireframes describe a single linear discovery flow (`Home → List → Detail → Stand`), not independent sections. Real routes ensure native swipe-back gestures and deep links work out of the box.
- **Built-in `Animated` over `react-native-reanimated`**: Every animation in the prototype is a native-driver `opacity` or `transform` (`translateX`, `translateY`, `scale`). Skipping Reanimated removes a heavy native dependency and avoids SDK version friction.
- **`react-native-svg` over Canvas/WebGL or raster images**: Icons, the 1,424-particle cloud, and the 3D/2D isometric venue map stay crisp at any zoom level and require zero external graphic assets.
- **System Helvetica Neue over custom font files**: A@W's brand typeface is Helvetica. Using iOS's built-in Helvetica Neue avoids async font loading and splash-screen delays.
- **Build-time Excel → JSON over runtime parsing**: Parsing `.xlsx` at build time keeps the mobile bundle fast, typed, and usable offline inside exhibition halls where reception is poor.
- **Hot-linked images (`expo-image`) over bundled assets**: Keeps the Git repo small while displaying the exhibitors' own up-to-date photography with automatic disk/memory caching.

### Limitations & honest markers

A core rule of this prototype is **never inventing product facts**:

- **Illustrative venue plan**: The export contains stand numbers (1–176) but no booth coordinates. `src/data/venue.ts` models a two-hall A@W layout and maps stands deterministically (1–105 → Hall 1, 106+ → Hall 2). Because hall, aisle, zone, distance, and walking time are illustrative, they are explicitly marked in the UI with a dashed `ExampleBadge` and orange `[brackets]`. Replacing the illustrative map with a real floor plan only requires updating `src/data/venue.ts`.
- **Simulated Scan & Pin**: The export provides one Scan & Pin URL per *exhibitor* (stored as `pinUrl`), not per product. Pinning is simulated in local session state with haptic feedback and a toast.
- **Language scope**: The wireframe showed EN | NL, whereas the Frankfurt export provides EN and DE, so the toggle is EN | DE. Only exhibition content switches language; UI chrome stays in English.
- **Truncated source titles**: Some titles are truncated in the client's Excel export (e.g., `"…ANTI-GLARE CON"`) and are displayed verbatim rather than edited.
- **Country of origin**: Mentioned in a wireframe annotation, but absent from the Excel export, so omitted.

---

## 9. Testing

### Available validation commands

```bash
npm run check                 # Runs tsc --noEmit (strict TypeScript) + expo lint (ESLint + React Compiler)
npm run typecheck             # TypeScript check only
npm run lint                  # ESLint check only
npx expo-doctor               # Verifies Expo SDK 58 dependency compatibility and config health
npx expo export --platform ios # Verifies full production iOS Metro bundle builds without errors
```

### What has been verified
- `npm run check` passes with **0 TypeScript errors and 0 lint warnings/errors**.
- `npx expo-doctor` passes **20/20 checks**.
- `npx expo export --platform ios` bundles cleanly.
- `python3 -m py_compile scripts/import-excel.py` validates the Excel import script.
- Data edge cases audited across all 214 items (including handling duplicate image URLs on item `94-195` without React key collisions).

### Known testing limitations
- There is no automated Jest/Detox test suite; this is a visual prototype without backend business logic.
- Live gesture feel (pan/zoom, haptics, scroll-linked header fade, iPhone SE compact layout) must be verified visually on a physical iPhone in Expo Go.

---

## 10. Development notes

### Key implementation details
- **O(1) data access**: `src/data/index.ts` builds lookup `Map`s and lowercase search haystacks once at startup, avoiding repeated `Array.find` / `Array.filter` calls during `FlatList` scrolling and search typing.
- **Stable `togglePin` callback**: `AppStateProvider` keeps a ref to the pinned `Set` so `togglePin` maintains a stable function reference. Toggling a pin in the material list only re-renders the single affected `MaterialCard`, not the entire visible list.
- **Pre-bucketed `ParticleField`**: Particles are grouped into 3 depth-layer arrays once at module load, and `ParticleField` is memoized with primitive props so language switches on Home never re-render the 1,424 SVG circles.
- **Memoized `IsoMap` + cached routes**: Booth blocks are pre-sorted in isometric painter's order in `src/data/venue.ts`, `standRouteInfo(stand)` is cached per stand, and `IsoMap` is memoized so expanding or collapsing the route sheet never re-renders the 3×-overscan SVG.
- **Session-only state**: Pins and language reset on reload by design so each client walkthrough starts fresh.

### Potential future improvements
- Plug in real booth coordinates in `src/data/venue.ts` once the Frankfurt floor plan CAD/JSON is provided.
- Connect `pinUrl` to the real A@W Scan & Pin backend or QR scanner.
- Localize UI chrome (buttons, empty states, route steps) into German alongside the product data.
- Add pinch-to-zoom alongside the existing pan gesture and `+`/`–` controls on the stand map.

---

## 11. Additional documentation

- [`AGENTS.md`](AGENTS.md) — Architecture rules, coding conventions, content integrity rules, and definition of done for contributors and AI coding agents.
- [`DESIGN.md`](DESIGN.md) — Brand alignment, colour and typography tokens, component guidelines, motion timing, responsive rules, and accessibility standards.

---

## License

No license is granted. The code is published for viewing; Architect@Work brand assets, exhibition content, and product photography belong to their respective owners.
