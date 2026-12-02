# DESIGN.md: Architect@Work demo design system

The visual rules of the app and the reasons behind them. Code is the source of truth for values: every token below lives in [`src/theme.ts`](src/theme.ts) and every component in [`src/components/`](src/components/). If you change a token, update this file in the same commit.

## Sources

| Source | Used for |
|---|---|
| *A@W Brand Identity Guidelines 2024* (`data/source/brandbook-2024.pdf`, local only, not in the repo) | Black and white base, Helvetica, one country accent per edition, typographic logo, `>>>` chevrons |
| Figma **"02 · Styleboards"** | Dark hall atmosphere, background `#0A0A0C`, material colours per product group, particle rules |
| Figma **"07 · Wireframes → prototyped wireframes"** | Screen structure, home tag positions, icon set, list card layout, stand finder flow |
| `data/source/innovations.xlsx` | All content, the edition (read from the Scan & Pin links), the product groups |

## 1. Design principles

1. **The app continues the hall.** The A@W hall is dark, with black stands and spotlights on the materials. The app is a dark room where content (photography, white cards) is lit.
2. **Black and white first, colour as a signal.** The UI is monochrome. Colour only ever *means* something: the edition (accent) or a product group (material colours).
3. **Sharp and typographic.** Rectangles, Helvetica and uppercase labels. No soft shadows, gradients or rounded cards.
4. **Real content, honestly marked.** Product content is never decorated or rewritten. Anything illustrative carries a visible marker (see §7).
5. **Calm motion.** Slow drift, short fades, native-driver transforms. Nothing bounces for attention.

## 2. Colour

### Base palette (`colors`)

| Token | Value | Role |
|---|---|---|
| `bg` | `#0A0A0C` | Screen background, the dark hall (styleboard "black") |
| `surface` | `#141518` | Cards, search field, bottom sheet |
| `raised` | `#2A2B2F` | Chips, tags, image placeholders, map controls (styleboard "dark") |
| `line` | `rgba(232,236,239,0.14)` | Hairline dividers and borders |
| `text` | `#FFFFFF` | Primary text and icons |
| `textSoft` | `#E8ECEF` | Body copy on dark (styleboard "light") |
| `muted` | `textSoft` @ 62% | Secondary text: exhibitor, meta, inactive labels |
| `faint` | `textSoft` @ 38% | Tertiary text: counts, placeholders, disabled |
| `paper` | `#FFFFFF` | White "cards": selected chips, primary button, tags on home, toast |
| `ink` | `#0A0A0C` | Text on `paper` |
| `inkMuted` | `ink` @ 50% | Secondary text on `paper` (count in a selected chip) |
| `scrim` | `bg` @ 55% | Behind icon buttons that sit on photography |
| `dotIdle` | white @ 40% | Inactive carousel dot on photography |
| `accent` | `#E97903` | Edition colour, see below |

### Edition accent

The brand gives each edition one country colour. This export is **Frankfurt 2026**, so the accent is Germany orange `#E97903` (brandbook p.9). It is used **only** for:

- the edition city on Home and in the list header,
- the target stand on the map and its "Stand N" callout,
- the pinned state (filled pin icon, "Pinned" button),
- `Placeholder` values (`[orange brackets]`),
- the brand `>>>` chevrons in the wayfinding row,
- the selected subcategory underline, "Read more", and the pressed state of a home tag.

Don't use it for decoration, headings or generic primary actions. The primary button is white.

If the app is pointed at another edition's export, change `colors.accent` to that country's colour from the brandbook. The city and year already come from the data (`edition` in `src/data/index.ts`).

### Material colours (`materialColors`)

One colour per product group, following the styleboard's Le Corbusier mapping. They appear **only as small markers**: chip dots, the 3 px bar under card and hero images, home tag dots, and particles. Never as backgrounds or text.

| Token | Value | Group (`CategorieEN`) | Idea |
|---|---|---|---|
| `sand` | `#CBB89D` | Interior finishing | surfaces |
| `amber` | `#D9A35B` | Building systems | energy |
| `redOchre` | `#B4664A` | Carcass, building envelope | facade |
| `cerulean` | `#8FD3E0` | Software & Digital Services | openings, sky |

### Map palette (`mapColors`)

The venue map uses dark greys between `bg` and `raised`, so the floor reads as architecture rather than UI. The target booth is `accent`, with two darker shades (`targetLeft`, `targetRight`) for its extruded sides. Green zones and the seminar room use muted greens taken from the floor plan.

## 3. Typography

The brand typeface is **Helvetica**. iOS uses the system's Helvetica Neue; web falls back to `"Helvetica Neue", Helvetica, Arial`; Android uses the system sans. No custom fonts are loaded, which keeps it Expo Go-friendly with zero font-loading flash.

Three weights only: Light 300 (reading), Medium 500 (controls), Bold 700 (structure).

| Token | Size / line height | Weight | Case | Use |
|---|---|---|---|---|
| `logo` | 19 / 18 | 700 | as typed | Two-line ARCHITECT / @WORK logo |
| `display` | 30 / 33 | 700 | — | Screen title ("Innovations") |
| `title` | 25 / 28 | 700 | UPPER | Material title on detail |
| `heading` | 19 / 23 | 700 | — | Section titles, stand number, empty state |
| `cardTitle` | 15 / 18 | 700 | UPPER | Card title, collapsed header title |
| `body` | 15 / 22 | 300 | — | Descriptions, route steps |
| `bodyStrong` | 15 / 20 | 500 | — | Button labels, wayfinding row |
| `small` | 13 / 18 | 300 | — | Secondary copy, card excerpt |
| `label` | 11 / 14, +0.7 tracking | 700 | UPPER | Exhibitor, edition, meta, EN/DE |
| `chip` | 12 / 15 | 500 | — | Chips, tags |

Uppercase titles mirror the brand's typographic style, and product titles in the export are already uppercase. All text is rendered through `<AppText variant>`.

## 4. Space, size and shape

- **Spacing scale (`space`)**: `xs 4 · sm 8 · md 12 · lg 16 · xl 20 · xxl 28 · xxxl 40`.
- **Screen padding**: `xl` (20) on Home and the list, `xxl` (28) on detail and the stand sheet, where reading comfort matters more.
- **Touch**: every target is at least **44 pt** (`touch`, Apple HIG), using `hitSlop` when the visual is smaller.
- **Shape**: everything is a sharp rectangle. White blocks echo the brand's "cards". The only rounded elements, which are all wireframe or OS conventions, are:
  - the toast pill,
  - the numbered route step circles,
  - the image carousel dots,
  - the sheet grabber and the "reset view" ring on the map.
- **No shadows, no gradients.** Depth comes from the `bg → surface → raised → paper` steps.
- **Pressed state**: opacity 0.6–0.75. Home tags turn `accent` while pressed.

## 5. Iconography and brand marks

- **Icons** (`Icon` in `ui.tsx`) are stroke paths copied from the Figma wireframe icon set: `back`, `forward`, `pin`, `search`, `close`, `check`, `down` (the long home arrow, Figma "Vector 12"). They use a 2 px stroke with round caps, and are filled only for the pinned state.
- **Logo** (`Logo`): the two-line typographic main logo, ARCHITECT / @WORK, in Helvetica Bold, always left-aligned (brandbook 04.1).
- **App icon / splash**: the A/@W symbol (brandbook 04.3) on `#0A0A0C`.
- **Chevrons** (`Chevrons`): the brand's `>>>` wayfinding arrow (brandbook 10 · Code), in the accent colour. It is used once, on "Find it at stand".

## 6. Components

All primitives live in `src/components/ui.tsx`.

| Component | What it is | Notes |
|---|---|---|
| `AppText` | Text with a `variant` token and `color` | The only way to render text |
| `Icon` | SVG stroke icon | `size`, `color`, `filled`, `rotate` |
| `Logo` | Typographic two-line logo | Has `accessibilityRole="header"` |
| `IconButton` | 44 × 44 square button | `onDark` adds a `scrim` for use over photos |
| `Chip` | Filter toggle with optional dot and count | Selected = `paper` with `ink` text |
| `Tag` | Static info label | `strong` = white (used for the stand number) |
| `Button` | Full-width 52 pt action | `primary` = white, `accent` = orange (only for completed states: pinned, arrived) |
| `ExampleBadge` | Dashed-outline label | Marks a whole area as non-source |
| `Placeholder` | Inline `[value]` in accent | Marks a single non-source value |
| `Chevrons` | Brand `>>>` | Wayfinding only |

Larger components:

| Component | File | Notes |
|---|---|---|
| `MaterialCard` | `material-card.tsx` | Image on the left (108 px) with the material bar and a pin button; exhibitor → title → excerpt → stand/subcategory tags → group and "+N more at this stand". Memoized for `FlatList` |
| `ParticleField` | `particle-field.tsx` | Home visual, memoized with pre-bucketed layers, see §8 |
| `IsoMap` | `iso-map.tsx` | Memoized 3D/2D SVG venue map renderer (geometry and routing live in `src/data/venue.ts`), see §8 |

The **toast** lives in `app-state.tsx`: a white pill near the bottom that fades in for 1.8 s.

## 7. Marking non-source content

The client must always be able to tell real data from illustration.

| Marker | Looks like | Use for |
|---|---|---|
| `<ExampleBadge label="…" />` | small uppercase text in a **dashed** outline | an area that is illustrative (the floor plan) |
| `<Placeholder>…</Placeholder>` | **orange** text in **[brackets]** | a single illustrative value inside real copy (hall, aisle, zone, distance, minutes) |

Map labels that are invented carry brackets too (`HALL [1]`). Never style real data in orange brackets, or the marker loses its meaning.

## 8. Screens: wireframe → final

### Home (`/`)
- **Wireframe**: logo, a grey blurred blob, subcategory tags around it, and a down arrow.
- **Final**: the blob becomes a **particle cloud** in the same silhouette (the Figma "Vector 16" shape), following the annotation "visual link with the wall visuals". Styleboard rules:
  - each innovation contributes the same number of particles (6), so the area per group = that group's share of the data,
  - each product gets its own shade of its group colour,
  - three depth layers drift slowly (5–9 s sine loops) and the cloud fades in over 1.4 s,
  - the layout is seeded, so it looks the same on every launch and on every device.
- Tag positions are taken **1:1 from the Figma frame** (402 × 874) and scaled to the screen. On narrow or short screens (iPhone SE) and with longer German labels, tags are clamped to the edges and nudged apart so they never overlap.
- The edition (FRANKFURT / 2026) is read from the data, with the city in the accent colour.
- Tap a tag → the list filtered to that subcategory. Tap the arrow → all innovations.

### Material list (`/materials`)
- Kept from the wireframe: group chips and cards.
- Added: **search** (title, exhibitor, subcategory, description, stand), **subcategory filters** as a second row (text with an accent underline, so they read as a level below the chips), **counts** on every filter, and an **empty state** with a reset button.
- The screen slides in from the bottom (the wireframe moves *down* from the cloud into the list), and its back control is the same long arrow rotated up.
- When opened from a home tag, the matching chip and subcategory scroll into view.

### Material detail (`/materials/[id]`)
- Kept from the wireframe: a hero image carousel, exhibitor, title, tags, description, a pin button, a wayfinding row, and previous/next.
- Added:
  - **EN | DE switch** (the wireframe shows EN | NL, but the export has EN and DE),
  - **Read more** for descriptions over 520 characters,
  - a **header bar** that fades in with the title once the hero scrolls away, so the floating buttons never sit on top of text,
  - **More at stand N**, with other innovations from the same exhibitor stand,
  - a **position indicator** ("12 / 48") in previous/next, which follows the order of the list the visitor came from,
  - the `>>>` wayfinding row.

### Stand finder (`/stand/[stand]`)
- Kept from the wireframe: map on top, route sheet below, 3D/2D toggle, zoom, and "Show me the way" with steps.
- The map is a **generated two-hall plan** modelled on the A@W venue layout: Hall 1, a T-shaped transit bridge with the entrance and installation, and Hall 2 with a bar and seminar room. Stands are mapped deterministically onto booth blocks, so 3D/2D, zoom, pan and route progress all really work.
- The **target stand is orange** instead of the wireframe's black, because black isn't visible on a dark base.
- The route draws as a dashed line. Each "Next step" turns one more leg solid white and checks off its step. The last step turns the button orange ("I'm at the stand") and returns to the detail screen.
- The whole map carries an `ExampleBadge`, and hall, aisle, zone, distance and time are `Placeholder`s.

## 9. Motion

| Where | What | Timing |
|---|---|---|
| Home | particle fade-in plus 3-layer drift | 1.4 s in; 5.2 / 6.9 / 8.6 s sine loops |
| Home → list | native slide from bottom | OS default |
| Detail header | opacity follows scroll | across 70 px near the end of the hero |
| Toast | fade plus 12 px rise | 180 ms in, 1.8 s hold, 260 ms out |
| Map zoom / reset | spring | friction 8 |
| Route sheet | `LayoutAnimation` ease in/out | OS default |
| Images | `expo-image` cross-fade | 250 ms |

All animations use the native driver. Haptics: a selection tick on navigation and filters, and a success notification on pin and on arrival.

## 10. Responsive behaviour & accessibility

### Responsive layout
- **Portrait iPhone first**: `app.json` locks orientation to portrait (`supportsTablet: false`). All screens respect `useSafeAreaInsets()` for notch and home-indicator clearance.
- **Compact screens (e.g. iPhone SE)**:
  - **Home**: When the measured particle stage height is `< 560 pt`, tags switch to compact padding/type (`11 pt`), and `placeTags()` clamps right-edge overflow (important for longer German labels) and runs a 4-pass horizontal/vertical collision-avoidance pass so tags never overlap.
  - **Material detail**: Hero image height scales with viewport width (`Math.round(width * 0.8)`).
  - **Stand finder**: When window height is `< 720 pt`, map controls and the route sheet tighten vertical spacing so the map remains usable alongside the expanded route steps.

### Accessibility
- Every interactive control has an `accessibilityRole` (e.g. `button`, `radio`, `radiogroup`), and icon-only controls have an `accessibilityLabel`.
- Stateful controls (chips, language switch, 3D/2D toggle, Previous/Next pager) expose `accessibilityState` (`selected` or `disabled`).
- Contrast: body text `textSoft` on `bg` is about 16:1, and `muted` stays above 4.5:1 for secondary text. `faint` is only for non-essential counts and disabled states.
- Touch targets are at least 44 pt (`touch`), using `hitSlop` when the visual element is smaller.

## 11. Guidelines for future design changes

1. **Tokens first**: Add or adjust colours, typography, and spacing only in `src/theme.ts`, and update this document in the same commit.
2. **Protect the monochrome hierarchy**: Keep the interface black, white, and dark grey. Never introduce new accent colours or use `colors.accent` outside the list in §2.
3. **Mark all non-source content**: Any illustrative visual or placeholder value must use `<ExampleBadge>` or `<Placeholder>`.
4. **Stay Expo Go–compatible**: Avoid custom font binaries or native shadow/blur packages that require a custom dev build.
