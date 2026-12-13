import type { MileageDay } from '@/domain/types';

/** Przykładowy przebieg z ostatnich 7 dni (od najstarszego do dzisiaj). */
export const weeklyMileage: MileageDay[] = [
  { label: 'Pn', km: 34 },
  { label: 'Wt', km: 52 },
  { label: 'Śr', km: 18 },
  { label: 'Cz', km: 41 },
  { label: 'Pt', km: 96 },
  { label: 'Sb', km: 12 },
  { label: 'Nd', km: 59 },
];
