import { useCallback, useMemo, useState } from 'react';

import { scheduleTasks } from '@/domain/service';
import type { ServiceTask } from '@/domain/types';

/** Stan demo w pamięci: lista zadań, które jeszcze czekają na wykonanie. */
export function useServiceTasks(initial: ServiceTask[], odometerKm: number) {
  const [doneIds, setDoneIds] = useState<ReadonlySet<string>>(() => new Set());

  const pending = useMemo(
    () => scheduleTasks(initial.filter((t) => !doneIds.has(t.id)), odometerKm),
    [initial, doneIds, odometerKm],
  );

  const markDone = useCallback((id: string) => {
    setDoneIds((prev) => new Set(prev).add(id));
  }, []);

  const reset = useCallback(() => setDoneIds(new Set()), []);

  return { pending, next: pending[0] ?? null, markDone, reset };
}
