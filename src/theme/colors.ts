/**
 * Neutralna paleta (czerń, biel, szarości) z czerwonym akcentem.
 * Statyczne hexy, żeby kolory dało się też animować (Reanimated).
 */
export const colors = {
  /** Tło ekranu, wykresu i wskazówki. */
  background: '#F5F5F7',
  /** Karty i panel. */
  surface: '#FFFFFF',
  /** Nagłówki, tekst, główny przycisk i obrys pierwszej karty. */
  ink: '#111114',
  /** Tekst drugorzędny. */
  inkMuted: '#55565E',
  /** Drugi przycisk, tło przycisku ×. */
  fill: '#EEEEF1',
  /** Delikatne obramowania i linie. */
  hairline: '#D9D9DE',
  /** Etykieta i klucz przy najbliższym serwisie, zaległości (tekst). */
  accentInk: '#BC2B1B',
  /** Postęp i wyróżniony słupek (grafika). */
  accent: '#D53824',
  /** Tor paska postępu. */
  track: '#E1E1E5',
  /** Przyciemnienie tła pod panelem. */
  scrim: 'rgba(17, 17, 20, 0.37)',
  onInk: '#FFFFFF',
} as const;
