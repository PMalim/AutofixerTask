import { Text, View } from 'react-native';
import Animated, { FadeOut, LinearTransition, ReduceMotion, useReducedMotion } from 'react-native-reanimated';

import type { ScheduledTask } from '@/domain/types';
import { colors, radius, shadow, space, type } from '@/theme/tokens';

import { ServiceListItem } from './service-list-item';

/** KONTRAKT (nie zmieniać bez uzgodnienia): sekcja "Plan serwisowy". */
export type ServiceListProps = {
  /** Pozostałe zadania, już posortowane od najbliższego terminu. */
  tasks: ScheduledTask[];
  /** Istniejący callback z useServiceTasks (haptykę dokłada ekran). */
  onMarkDone: (id: string) => void;
};

// Buildery animacji układu na poziomie modułu (nie odtwarzane przy każdym renderze).
/** Znikający wiersz: samo krycie, więc zostaje też przy ograniczonym ruchu. */
const ROW_EXIT = FadeOut.duration(180).reduceMotion(ReduceMotion.Never);
/** Domknięcie luki po usuniętym wierszu (ruch — pomijany przy reduced motion). */
const ROW_REFLOW = LinearTransition.duration(200);

function taskCountLabel(n: number): string {
  const lastTwo = n % 100;
  const last = n % 10;
  if (n === 1) return '1 zadanie';
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return `${n} zadania`;
  return `${n} zadań`;
}

export function ServiceList({ tasks, onMarkDone }: ServiceListProps) {
  const reduced = useReducedMotion();
  const layout = reduced ? undefined : ROW_REFLOW;

  if (tasks.length === 0) return null;

  return (
    <View style={{ gap: space.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: space.md }}>
        <Text accessibilityRole="header" style={{ ...type.title3, color: colors.ink }}>
          Plan serwisowy
        </Text>
        <Text style={{ ...type.footnote, color: colors.inkMuted, fontVariant: ['tabular-nums'] }}>
          {taskCountLabel(tasks.length)}
        </Text>
      </View>

      <Animated.View
        layout={layout}
        style={{
          backgroundColor: colors.surface,
          borderRadius: radius.md,
          borderCurve: 'continuous',
          paddingHorizontal: space.lg,
          boxShadow: shadow.surface,
        }}
      >
        {tasks.map((task, index) => (
          <Animated.View
            key={task.id}
            exiting={ROW_EXIT}
            layout={layout}
            style={index > 0 ? { borderTopWidth: 1, borderTopColor: colors.hairline } : undefined}
          >
            <ServiceListItem task={task} isNext={index === 0} onMarkDone={onMarkDone} />
          </Animated.View>
        ))}
      </Animated.View>
    </View>
  );
}
