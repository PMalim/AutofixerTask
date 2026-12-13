import type { Car, ServiceTask } from '@/domain/types';

/** Przykładowe dane demo. Stan "wykonane" trzymamy tylko w pamięci. */
export const car: Car = {
  make: 'Toyota',
  model: 'Corolla',
  year: 2019,
  engine: '1.8 Hybrid',
  odometerKm: 127_550,
};

export const serviceTasks: ServiceTask[] = [
  {
    id: 'brake-fluid',
    title: 'Wymiana płynu hamulcowego',
    lastDoneKm: 99_500,
    intervalKm: 30_000,
  },
  {
    id: 'oil',
    title: 'Wymiana oleju',
    lastDoneKm: 113_000,
    intervalKm: 15_000,
  },
  {
    id: 'cabin-filter',
    title: 'Filtr kabinowy',
    lastDoneKm: 116_000,
    intervalKm: 15_000,
  },
];
