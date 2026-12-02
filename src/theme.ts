import { Platform, TextStyle } from 'react-native';

/**
 * Design tokens. Sources:
 * - A@W Brand Identity Guidelines 2024 (black/white base, Helvetica, one country accent per edition)
 * - Figma "02 · Styleboards" (dark hall base #0A0A0C, material colours per product group)
 */
export const colors = {
  bg: '#0A0A0C', // styleboard "black" – the dark A@W hall
  surface: '#141518',
  raised: '#2A2B2F', // styleboard "dark"
  line: 'rgba(232,236,239,0.14)',
  text: '#FFFFFF',
  textSoft: '#E8ECEF', // styleboard "light"
  muted: 'rgba(232,236,239,0.62)',
  faint: 'rgba(232,236,239,0.38)',
  paper: '#FFFFFF',
  ink: '#0A0A0C',
  scrim: 'rgba(10,10,12,0.55)',
  /** Edition accent: Germany (#E97903, brandbook p.9) because the export is the Frankfurt 2026 edition. */
  accent: '#E97903',
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28, xxxl: 40 } as const;

/** Brand typeface is Helvetica. iOS ships Helvetica Neue; other platforms fall back to the system sans. */
const family = Platform.select({
  ios: 'Helvetica Neue',
  web: '"Helvetica Neue", Helvetica, Arial, sans-serif',
  default: undefined,
});

const t = (size: number, lineHeight: number, weight: TextStyle['fontWeight'], extra?: TextStyle): TextStyle => ({
  fontFamily: family,
  fontSize: size,
  lineHeight,
  fontWeight: weight,
  ...extra,
});

export const type = {
  logo: t(19, 18, '700', { letterSpacing: -0.2 }),
  display: t(30, 33, '700', { letterSpacing: -0.4 }),
  title: t(25, 28, '700', { textTransform: 'uppercase', letterSpacing: -0.2 }),
  heading: t(19, 23, '700'),
  cardTitle: t(15, 18, '700', { textTransform: 'uppercase' }),
  body: t(15, 22, '300'),
  bodyStrong: t(15, 20, '500'),
  small: t(13, 18, '300'),
  label: t(11, 14, '700', { textTransform: 'uppercase', letterSpacing: 0.7 }),
  chip: t(12, 15, '500'),
} as const;

export type TypeVariant = keyof typeof type;

/** Hit target minimum (Apple HIG). */
export const touch = 44;
