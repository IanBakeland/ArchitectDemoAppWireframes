# Architect@Work — mobile app demo

Clickable Expo / React Native prototype of the A@W visitor app, built from the Figma page **"07 · Wireframes → prototyped wireframes"** and the innovations export of **A@W Frankfurt 2026** (214 innovations, 142 exhibitors).

The app has no backend. All content comes from `src/data/innovations.json`, which is generated from the Excel file.

## Run it on an iPhone (Expo Go)

```bash
npm install
npx expo start          # scan the QR code with the iPhone camera, open in Expo Go
```

Your iPhone and Mac must be on the same network. If they aren't, run `npx expo start --tunnel`. To preview in a browser, run `npx expo start --web`.

## Screens

| Route | Screen (Figma frame) |
|---|---|
| `/` | Home: an A@W particle cloud with subcategory tags. Tap a tag to see that subcategory; tap the arrow to see all innovations |
| `/materials` | Material list: search, group filters, subcategory filters, cards with a pin button |
| `/materials/[id]` | Material detail: image carousel, EN/DE switch, "Pin this material", "Find it at stand", other products at the same stand, previous/next |
| `/stand/[stand]` | Stand finder: isometric 3D/2D map, zoom, route sheet with "Show me the way" steps |

## Update the data

1. Replace `data/source/innovations.xlsx` with a new export that has the same column headers.
2. Run `pip install openpyxl && python3 scripts/import-excel.py`.
3. The script rewrites `src/data/innovations.json`. It skips exact duplicate rows (the current export has 10).

## Commands

```bash
npx tsc --noEmit   # typecheck
npx expo lint      # lint
```

## Limitations and missing source material

- **Venue plan**: the data has stand numbers but no floor plan. The stand-finder map, halls, distance and route steps are an *example layout*. On screen they are marked with a dashed "Example layout" badge, and placeholder values appear in orange `[brackets]`.
- **Venue plan**: the Excel export has stand numbers (1–176) but no booth coordinates. The stand finder renders a two-hall A@W floor plan (Hall 1, T-shaped transit bridge with entrance, and Hall 2 with bar & seminar room) and maps stands deterministically onto booth blocks (1–105 in Hall 1, 106+ in Hall 2) with pan and zoom. Mapped values appear in orange `[brackets]` alongside a dashed badge.
- **Scan & Pin**: the export contains one Scan & Pin link per *exhibitor*, not per product. In the app, pinning is simulated: the state is stored locally and a toast confirms it. The real link is kept in the data as `pinUrl`.
- **Language**: the wireframe shows EN | NL, but the export contains EN and DE, so the app's switch is EN | DE. Only content is translated; the UI labels stay in English.
- **Country** (a wireframe annotation) is not in the data, so it isn't shown.
- Some titles are truncated in the source (for example "…ANTI-GLARE CON"). They are shown exactly as exported.
- Pins and the language choice reset when the app reloads.
