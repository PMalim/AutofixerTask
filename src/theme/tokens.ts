/**
 * Wspólne tokeny UI. Komponenty importują je stąd zamiast wpisywać liczby na sztywno.
 */
export { colors } from './colors';

/** Odstępy w dp. */
export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  card: 14,
  lg: 16,
  pad: 18,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

/** Marginesy ekranu: karty 16 dp, nagłówki i tekst 20 dp. */
export const gutter = { card: 16, text: 20 } as const;

export const radius = {
  button: 12,
  bigButton: 15,
  card: 18,
  sheet: 24,
  pill: 999,
} as const;

/** Minimalny obszar dotyku (Material: 48 dp). */
export const touch = { min: 48 } as const;

/**
 * Inter w czterech odmianach. Na Androidzie każda waga to osobna rodzina,
 * więc nie ustawiamy fontWeight (system dorobiłby sztuczne pogrubienie).
 */
export const font = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
} as const;

/** Skala typografii (rozmiar / wysokość linii w dp). Skalowanie tekstu systemu zostaje włączone. */
export const type = {
  largeTitle: { fontFamily: font.bold, fontSize: 34, lineHeight: 41, letterSpacing: -0.9 },
  sheetTitle: { fontFamily: font.bold, fontSize: 25, lineHeight: 32, letterSpacing: -0.5 },
  section: { fontFamily: font.bold, fontSize: 23, lineHeight: 29, letterSpacing: -0.5 },
  title: { fontFamily: font.bold, fontSize: 21, lineHeight: 27, letterSpacing: -0.4 },
  heroNumber: { fontFamily: font.bold, fontSize: 52, lineHeight: 60, letterSpacing: -1.8 },
  heroPrefix: { fontFamily: font.medium, fontSize: 24, lineHeight: 30, letterSpacing: -0.3 },
  heroUnit: { fontFamily: font.semibold, fontSize: 26, lineHeight: 32, letterSpacing: -0.4 },
  weekTotal: { fontFamily: font.bold, fontSize: 31, lineHeight: 38, letterSpacing: -1 },
  odometer: { fontFamily: font.semibold, fontSize: 18, lineHeight: 24, letterSpacing: -0.2 },
  dueStrong: { fontFamily: font.bold, fontSize: 18, lineHeight: 24, letterSpacing: -0.2 },
  button: { fontFamily: font.semibold, fontSize: 16, lineHeight: 22 },
  bigButton: { fontFamily: font.semibold, fontSize: 18, lineHeight: 24, letterSpacing: -0.2 },
  body: { fontFamily: font.regular, fontSize: 16, lineHeight: 22 },
  bodyStrong: { fontFamily: font.semibold, fontSize: 16, lineHeight: 22 },
  secondary: { fontFamily: font.regular, fontSize: 15, lineHeight: 20 },
  caption: { fontFamily: font.regular, fontSize: 14, lineHeight: 20 },
  eyebrow: { fontFamily: font.semibold, fontSize: 14, lineHeight: 18, letterSpacing: 1.2, textTransform: 'uppercase' },
  value: { fontFamily: font.semibold, fontSize: 12, lineHeight: 16 },
} as const;
