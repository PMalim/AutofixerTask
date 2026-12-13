/**
 * Wspólne tokeny UI. Wartości wzięte z obecnego ekranu głównego.
 * Komponenty importują je stąd zamiast wpisywać liczby na sztywno.
 */
export { colors } from './colors';

/** Odstępy w dp (siatka 4). */
export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radius = {
  sm: 12,
  md: 20,
  lg: 28,
  pill: 999,
} as const;

/** Minimalny obszar dotyku (Material: 48 dp). */
export const touch = { min: 48 } as const;

/**
 * Skala typografii. Font systemowy (Roboto na Androidzie).
 * Liczby (km) zawsze z fontVariant: ['tabular-nums'].
 */
export const type = {
  display: { fontSize: 56, lineHeight: 60, fontWeight: '800', letterSpacing: -1.5 },
  title1: { fontSize: 34, lineHeight: 40, fontWeight: '800', letterSpacing: -0.8 },
  title2: { fontSize: 24, lineHeight: 30, fontWeight: '600' },
  title3: { fontSize: 20, lineHeight: 26, fontWeight: '700' },
  body: { fontSize: 17, lineHeight: 22, fontWeight: '600' },
  callout: { fontSize: 15, lineHeight: 20, fontWeight: '600' },
  subhead: { fontSize: 15, lineHeight: 21, fontWeight: '400' },
  footnote: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
  eyebrow: { fontSize: 12, lineHeight: 16, fontWeight: '700', letterSpacing: 1.4, textTransform: 'uppercase' },
} as const;

export const shadow = {
  card: '0 12px 32px rgba(30, 58, 43, 0.28)',
  surface: '0 1px 2px rgba(29, 27, 22, 0.06)',
} as const;
