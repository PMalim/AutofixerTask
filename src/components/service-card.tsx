import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { cubicBezier, useReducedMotion } from 'react-native-reanimated';

import { dueLabel, formatKm } from '@/domain/service';
import type { ScheduledTask } from '@/domain/types';
import { colors, radius, space, touch, type } from '@/theme/tokens';

import { CheckIcon, WrenchIcon } from './icons';

/** Press feedback: 120 ms, skala 0.97, ease-out (pomijane przy ograniczonym ruchu). */
const PRESS_EASE = cubicBezier(0.23, 1, 0.32, 1);
const BUTTON_MIN_HEIGHT = 50;

/** Etykieta z kluczem nad najbliższym zadaniem. Zaległość sygnalizujemy innym tekstem. */
export function NextServiceEyebrow({ overdue }: { overdue: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
      <WrenchIcon />
      <Text style={{ ...type.eyebrow, color: colors.accentInk, flexShrink: 1 }}>
        {overdue ? 'Serwis po terminie' : 'Najbliższy serwis'}
      </Text>
    </View>
  );
}

/** "za 1 950 km" / "po terminie o 300 km" / "termin dziś" jako jedno zdanie dla czytnika. */
export function dueSpeech(kmLeft: number): string {
  const due = dueLabel(kmLeft);
  return `${due.prefix} ${due.value.replace(' km', ' kilometrów')}`;
}

/** Wiersz "Termin przy …" + "co …": na wąskim ekranie lub przy dużym piśmie łamie się do dwóch linii. */
function DueMeta({ task, showInterval }: { task: ScheduledTask; showInterval: boolean }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: space.md }}>
      <Text style={{ ...type.secondary, color: colors.inkMuted, fontVariant: ['tabular-nums'] }}>
        Termin przy {formatKm(task.dueAtKm)} km
      </Text>
      {showInterval && task.intervalKm > 0 && (
        <Text style={{ ...type.secondary, color: colors.inkMuted, fontVariant: ['tabular-nums'] }}>
          co {formatKm(task.intervalKm)} km
        </Text>
      )}
    </View>
  );
}

type CardProps = {
  task: ScheduledTask;
  onMarkDone: (id: string) => void;
};

/** Pierwsza karta: najbliższe zadanie z dużym terminem, paskiem interwału i czarnym przyciskiem. */
export function NextServiceCard({ task, onMarkDone }: CardProps) {
  const due = dueLabel(task.kmLeft);
  const hasUnit = due.value.endsWith(' km');
  const number = hasUnit ? due.value.slice(0, -3) : due.value;
  const valueColor = due.overdue ? colors.accentInk : colors.ink;
  const showProgress = task.intervalKm > 0 && Number.isFinite(task.progress);
  const percent = showProgress ? Math.round(task.progress * 100) : 0;

  const a11yLabel = [
    due.overdue ? 'Serwis po terminie' : 'Najbliższy serwis',
    task.title,
    dueSpeech(task.kmLeft),
    `termin przy ${formatKm(task.dueAtKm)} kilometrów`,
    task.intervalKm > 0 ? `co ${formatKm(task.intervalKm)} kilometrów, minęło ${percent}% interwału` : null,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderWidth: 2,
        borderColor: colors.ink,
        borderRadius: radius.card,
        borderCurve: 'continuous',
        padding: space.pad,
        gap: space.xxl,
      }}
    >
      <View accessible accessibilityLabel={a11yLabel} style={{ gap: space.sm }}>
        <NextServiceEyebrow overdue={due.overdue} />
        <Text style={{ ...type.title, color: colors.ink }}>{task.title}</Text>

        {/* "za", liczba i "km" na wspólnej linii bazowej; przy dużym piśmie łamią się naturalnie. */}
        <Text style={{ lineHeight: type.heroNumber.lineHeight, color: valueColor, marginTop: -space.xs }}>
          <Text style={{ fontFamily: type.heroPrefix.fontFamily, fontSize: type.heroPrefix.fontSize, color: valueColor }}>
            {due.prefix}{' '}
          </Text>
          <Text
            style={{
              fontFamily: type.heroNumber.fontFamily,
              fontSize: type.heroNumber.fontSize,
              letterSpacing: type.heroNumber.letterSpacing,
              fontVariant: ['tabular-nums'],
              color: valueColor,
            }}
          >
            {number}
          </Text>
          {hasUnit && (
            <Text style={{ fontFamily: type.heroUnit.fontFamily, fontSize: type.heroUnit.fontSize, color: valueColor }}>
              {' km'}
            </Text>
          )}
        </Text>

        {showProgress && (
          <View
            style={{
              height: 5,
              marginTop: space.xs,
              marginBottom: space.sm,
              borderRadius: radius.pill,
              backgroundColor: colors.track,
              overflow: 'hidden',
            }}
          >
            <View
              style={{
                width: `${percent}%`,
                height: '100%',
                borderRadius: radius.pill,
                backgroundColor: colors.accent,
              }}
            />
          </View>
        )}

        <DueMeta task={task} showInterval />
      </View>

      <MarkDoneButton title={task.title} primary onPress={() => onMarkDone(task.id)} />
    </View>
  );
}

/** Kolejne zadania: nazwa i termin w jednym wierszu, jasny przycisk. */
export function ServiceCard({ task, onMarkDone }: CardProps) {
  const due = dueLabel(task.kmLeft);

  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.hairline,
        borderRadius: radius.card,
        borderCurve: 'continuous',
        padding: space.pad,
        paddingTop: space.pad + 1,
        gap: space.xxl,
      }}
    >
      <View
        accessible
        accessibilityLabel={`${task.title}, ${dueSpeech(task.kmLeft)}, termin przy ${formatKm(task.dueAtKm)} kilometrów`}
        style={{ gap: space.xs }}
      >
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: space.md }}>
          <Text style={{ ...type.title, color: colors.ink, flexShrink: 1 }}>{task.title}</Text>
          <Text
            style={{
              ...type.title,
              fontFamily: type.bodyStrong.fontFamily,
              color: due.overdue ? colors.accentInk : colors.ink,
              fontVariant: ['tabular-nums'],
            }}
          >
            {due.prefix} {due.value}
          </Text>
        </View>
        <DueMeta task={task} showInterval={false} />
      </View>

      <MarkDoneButton title={task.title} primary={false} onPress={() => onMarkDone(task.id)} />
    </View>
  );
}

/** Stan pustej listy: bez paska i bez akcji wykonania; zostaje powrót do danych demo. */
export function AllDoneCard({ onReset }: { onReset: () => void }) {
  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.hairline,
        borderRadius: radius.card,
        borderCurve: 'continuous',
        padding: space.pad,
        gap: space.xl,
      }}
    >
      <View accessible style={{ gap: space.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
          <CheckIcon color={colors.ink} size={22} />
          <Text accessibilityRole="header" style={{ ...type.title, color: colors.ink, flexShrink: 1 }}>
            Wszystko na bieżąco
          </Text>
        </View>
        <Text style={{ ...type.secondary, color: colors.inkMuted }}>
          Żadna czynność nie czeka. Damy znać, gdy zbliży się kolejny termin.
        </Text>
      </View>
      <Pressable
        onPress={onReset}
        accessibilityRole="button"
        accessibilityLabel="Przywróć dane demo"
        android_ripple={{ color: 'rgba(17, 17, 20, 0.08)' }}
        style={{
          minHeight: BUTTON_MIN_HEIGHT,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: space.lg,
          borderRadius: radius.button,
          borderCurve: 'continuous',
          overflow: 'hidden',
          backgroundColor: colors.fill,
        }}
      >
        <Text style={{ ...type.button, color: colors.ink }}>Przywróć dane demo</Text>
      </Pressable>
    </View>
  );
}

type MarkDoneButtonProps = { title: string; primary: boolean; onPress: () => void };

function MarkDoneButton({ title, primary, onPress }: MarkDoneButtonProps) {
  const reduced = useReducedMotion();
  const [pressed, setPressed] = useState(false);
  const fg = primary ? colors.onInk : colors.ink;

  return (
    <Animated.View
      style={{
        borderRadius: radius.button,
        borderCurve: 'continuous',
        overflow: 'hidden',
        transform: [{ scale: pressed && !reduced ? 0.97 : 1 }],
        transitionProperty: 'transform',
        transitionDuration: '120ms',
        transitionTimingFunction: PRESS_EASE,
      }}
    >
      <Pressable
        onPress={onPress}
        onPressIn={() => setPressed(true)}
        onPressOut={() => setPressed(false)}
        pressRetentionOffset={16}
        android_ripple={{ color: primary ? 'rgba(255, 255, 255, 0.2)' : 'rgba(17, 17, 20, 0.08)' }}
        accessibilityRole="button"
        accessibilityLabel={`Oznacz jako wykonane: ${title}`}
        accessibilityHint="Usuwa zadanie z planu serwisowego"
        style={{
          minHeight: Math.max(BUTTON_MIN_HEIGHT, touch.min),
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: space.md,
          paddingHorizontal: space.lg,
          paddingVertical: space.sm,
          borderRadius: radius.button,
          borderCurve: 'continuous',
          overflow: 'hidden',
          backgroundColor: primary ? colors.ink : colors.fill,
        }}
      >
        <CheckIcon color={fg} />
        <Text style={{ ...type.button, color: fg, flexShrink: 1, textAlign: 'center' }}>Oznacz jako wykonane</Text>
      </Pressable>
    </Animated.View>
  );
}
