# Agent guide — Architect@Work demo

A visual prototype for a client presentation. **It must keep running in Expo Go on iPhone**, so do not add libraries with native code that Expo Go doesn't bundle. SDK 58, Expo Router, TypeScript strict, React Compiler on.

## Commands
```bash
npx expo install <pkg>   # never npm/yarn add directly
npx expo start           # dev server (scan with Expo Go)
npx tsc --noEmit && npx expo lint   # run both before declaring work done
python3 scripts/import-excel.py     # regenerate data from data/source/innovations.xlsx
```

## Layout
- `src/app/`: routes only (`index`, `materials/index`, `materials/[id]`, `stand/[stand]`, `_layout`).
- `src/components/`: `ui.tsx` (primitives), `MaterialCard`, `ParticleField`, `IsoMap`.
- `src/data/`: `innovations.json` (generated, never edit by hand) and `index.ts` (types, categories, helpers, search).
- `src/state/app-state.tsx`: one context for language, pins, prev/next results and the toast. Nothing is persisted.
- `src/theme.ts`: all tokens. See DESIGN.md.

## Rules
- **Never invent product facts.** Every exhibitor, title, text, category, stand and image must come from the Excel file. Anything that isn't in the source (the venue map, route distance and steps) must be marked visibly: use `ExampleBadge` or the orange `[bracket]` placeholder style.
- Use tokens from `theme.ts`. Don't hardcode new colours or font sizes in screens.
- Keep shapes sharp (no border radius) and use the accent sparingly. See DESIGN.md.
- Every visible control must do something. Use the `tap()` helper for haptics, because it is a no-op on web.
- Hold animated values in `useState(() => new Animated.Value(..))[0]`, not `useRef().current`. The React Compiler lint rule `react-hooks/refs` rejects the ref form.
- In RN 0.88, ScrollView refs are typed `useRef<ScrollViewInstance>`.
- Remote images are `https://exhibitorgate.com/...`. The import script rewrites the export's `http://` links.
