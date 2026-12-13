import { Text, View } from 'react-native';
import Animated, { FadeOut, LinearTransition, ReduceMotion, useReducedMotion } from 'react-native-reanimated';

import type { ScheduledTask } from '@/domain/types';
import { colors, gutter, space, type } from '@/theme/tokens';

import { AllDoneCard, NextServiceCard, ServiceCard } from './service-card';

/** Sekcja "Plan serwisowy": każde zadanie raz, najbliższe jako pierwsza, wyróżniona karta. */
export type ServiceListProps = {
  /** Pozostałe zadania, już posortowane od najbliższego terminu. */
  tasks: ScheduledTask[];
  /** Istniejący callback z useServiceTasks (haptykę dokłada ekran). */
  onMarkDone: (id: string) => void;
  /** Przywraca dane demo (w stanie "Wszystko na bieżąco"). */
  onReset: () => void;
};

/** Znikająca karta: samo krycie, więc zostaje też przy ograniczonym ruchu. */
const CARD_EXIT = FadeOut.duration(180).reduceMotion(ReduceMotion.Never);
/** Domknięcie luki po usuniętej karcie (ruch: pomijany przy reduced motion). */
const CARD_REFLOW = LinearTransition.duration(220);

export function taskCountLabel(n: number): string {
  const lastTwo = n % 100;
  const last = n % 10;
  if (n === 1) return '1 zadanie';
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return `${n} zadania`;
  return `${n} zadań`;
}

export function ServiceList({ tasks, onMarkDone, onReset }: ServiceListProps) {
  const reduced = useReducedMotion();
  const layout = reduced ? undefined : CARD_REFLOW;

  return (
    <View style={{ gap: space.card }}>
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          columnGap: space.md,
          paddingHorizontal: gutter.text - gutter.card,
        }}
      >
        <Text accessibilityRole="header" style={{ ...type.section, color: colors.ink }}>
          Plan serwisowy
        </Text>
        <Text style={{ ...type.body, color: colors.inkMuted, fontVariant: ['tabular-nums'] }}>
          {taskCountLabel(tasks.length)}
        </Text>
      </View>

      {tasks.length === 0 ? (
        <AllDoneCard onReset={onReset} />
      ) : (
        tasks.map((task, index) => (
          <Animated.View key={task.id} exiting={CARD_EXIT} layout={layout}>
            {index === 0 ? (
              <NextServiceCard task={task} onMarkDone={onMarkDone} />
            ) : (
              <ServiceCard task={task} onMarkDone={onMarkDone} />
            )}
          </Animated.View>
        ))
      )}
    </View>
  );
}
