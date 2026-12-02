# Design system

Sources: *A@W Brand Identity Guidelines 2024* (`data/source/brandbook-2024.pdf`), Figma "02 · Styleboards" and "07 · Wireframes". Tokens live in `src/theme.ts`.

## Direction
- **Dark hall base.** The styleboard says the A@W hall is dark, with black stands and spotlights, and that the app should continue that atmosphere. The background is `#0A0A0C`.
- **Black and white plus one edition accent.** The brand uses one country colour per edition. This export is Frankfurt, so the accent is Germany `#E97903`. Use it sparingly: the edition city, the target stand, the pinned state, placeholders, and the `>>>` chevrons.
- **Material colours per product group.** These follow the styleboard's Le Corbusier mapping. They appear only as small markers (chip dots, card image bars, particles):

| Group | Colour |
|---|---|
| Interior finishing (surfaces) | sand `#CBB89D` |
| Building systems (energy) | amber `#D9A35B` |
| Building envelope (facade) | red ochre `#B4664A` |
| Software & digital | cerulean `#8FD3E0` |

- **Sharp rectangles.** No rounded cards, gradients or shadows. White blocks echo the brand's "cards". The only rounded elements are the toast pill, the route step numbers and the carousel dots, as in the wireframe.

## Colour tokens
`bg #0A0A0C · surface #141518 · raised #2A2B2F · textSoft #E8ECEF · muted 62% · faint 38% · line 14% · paper #FFF · accent #E97903`

## Typography
The brand typeface is Helvetica. iOS uses Helvetica Neue in Light (300), Medium (500) and Bold (700).

| Token | Size/LH | Use |
|---|---|---|
| display | 30/33 bold | screen title |
| title | 25/28 bold caps | material title |
| heading | 19/23 bold | section title |
| cardTitle | 15/18 bold caps | card title |
| body | 15/22 light | descriptions |
| small | 13/18 light | secondary text |
| label | 11/14 bold caps +0.7 | exhibitor, meta, edition |
| chip | 12/15 medium | chips and tags |

The logo is the typographic two-line main logo (ARCHITECT / @WORK), always left-aligned (brandbook 04.1). The app icon is the A/@W symbol (04.3).

## Spacing and touch
The spacing scale is 4 · 8 · 12 · 16 · 20 · 28 · 40. Screen padding is 20 on lists and 28 on detail screens. Every tap target is at least 44 pt.

## Components (`src/components`)
`AppText`, `Icon` (stroke paths copied from the Figma icon set), `Logo`, `IconButton`, `Chip` (filter), `Tag` (info), `Button` (primary white / accent), `ExampleBadge` (marks non-source content), `Chevrons` (brand `>>>`), `MaterialCard`, `ParticleField`, `IsoMap`.

## Wireframe → final mapping
- **Home**: the tag positions are taken 1:1 from Figma. The grey blurred blob is replaced by a particle cloud in the same silhouette, which follows the annotation "visual link with the wall visuals". Particle share = product share, and each product gets its own shade. Motion is slow.
- **List**: the wireframe chips and cards are kept. Added: search, subcategory (secondary) filters, counts, and an empty state.
- **Detail**: the wireframe structure is kept. Added: "Read more" for long texts, a header that fades in when the hero scrolls away, a position indicator in previous/next, and the `>>>` wayfinding row.
- **Stand finder**: the wireframe structure is kept. The map is a generated isometric layout so that 3D/2D, zoom and route progress actually work. The target stand is shown in the edition colour instead of black, because black isn't visible on a dark base.
