/**
 * Losuje indeks wskazówki różny od poprzedniego, więc dwa kolejne otwarcia
 * nigdy nie pokażą tej samej. Losujemy z (n - 1) pozostałych, bez pętli.
 */
export function pickTipIndex(count: number, previous: number | null, random: () => number = Math.random): number {
  if (count <= 1) return 0;
  if (previous === null || previous < 0 || previous >= count) return Math.floor(random() * count);
  const offset = 1 + Math.floor(random() * (count - 1));
  return (previous + offset) % count;
}
