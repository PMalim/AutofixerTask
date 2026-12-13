import type { ScheduledTask, ServiceTask } from './types';

export function scheduleTask(task: ServiceTask, odometerKm: number): ScheduledTask {
  const dueAtKm = task.lastDoneKm + task.intervalKm;
  const used = (odometerKm - task.lastDoneKm) / task.intervalKm;
  return {
    ...task,
    dueAtKm,
    kmLeft: dueAtKm - odometerKm,
    progress: Math.min(1, Math.max(0, used)),
  };
}

/** Pozostałe zadania posortowane od najbliższego terminu (po terminie na górze). */
export function scheduleTasks(tasks: ServiceTask[], odometerKm: number): ScheduledTask[] {
  return tasks
    .map((task) => scheduleTask(task, odometerKm))
    .sort((a, b) => a.kmLeft - b.kmLeft);
}

/** 127550 -> "127 550" (twarda spacja, żeby liczba się nie łamała). */
export function formatKm(km: number): string {
  return Math.round(Math.abs(km))
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export type DueLabel = { prefix: string; value: string; overdue: boolean };

export function dueLabel(kmLeft: number): DueLabel {
  if (kmLeft < 0) return { prefix: 'po terminie o', value: `${formatKm(kmLeft)} km`, overdue: true };
  if (kmLeft === 0) return { prefix: 'termin', value: 'dziś', overdue: false };
  return { prefix: 'za', value: `${formatKm(kmLeft)} km`, overdue: false };
}
