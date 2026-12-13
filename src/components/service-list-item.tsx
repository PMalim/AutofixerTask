import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { cubicBezier, useReducedMotion } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { dueLabel, formatKm } from '@/domain/service';
import type { ScheduledTask } from '@/domain/types';
import { colors, radius, space, touch, type } from '@/theme/tokens';

type Props = {
  task: ScheduledTask;
  isNext: boolean;
  onMarkDone: (id: string) => void;
};

/** Ripple Material w odcieniu akcentu (accent #1E3A2B @ 16%). */
const RIPPLE = { color: 'rgba(30, 58, 43, 0.16)', borderless: false } as const;

/** Press feedback wg przepisu: 120 ms, skala 0.97, ease-out. */
const PRESS_EASE = cubicBezier(0.23, 1, 0.32, 1);

export function ServiceListItem({ task, isNext, onMarkDone }: Props) {
  const due = dueLabel(task.kmLeft);
  const reduced = useReducedMotion();
  const [pressed, setPressed] = useState(false);

  return (
    <View style={{ paddingVertical: space.lg, gap: space.md }}>
      {/* Treść: tytuł + "przy X km" po lewej, termin wyrównany do prawej. */}
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: space.md }}>
        <View style={{ flex: 1, gap: space.xs }}>
          {isNext && (
            <View
              style={{
                alignSelf: 'flex-start',
                backgroundColor: colors.accentSoft,
                borderRadius: radius.pill,
                borderCurve: 'continuous',
                paddingHorizontal: space.sm,
                paddingVertical: 2,
              }}
            >
              <Text style={{ ...type.eyebrow, color: colors.accent }}>
                Najbliższe
              </Text>
            </View>
          )}
          <Text selectable style={{ ...type.body, color: colors.ink }}>
            {task.title}
          </Text>
          <Text style={{ ...type.footnote, color: colors.inkMuted, fontVariant: ['tabular-nums'] }}>
            przy {formatKm(task.dueAtKm)} km
          </Text>
        </View>

        <View style={{ alignItems: 'flex-end', gap: 2 }}>
          <Text style={{ ...type.footnote, color: colors.inkMuted }}>{due.prefix}</Text>
          {due.overdue ? (
            <View
              style={{
                backgroundColor: colors.overdue,
                borderRadius: radius.pill,
                borderCurve: 'continuous',
                paddingHorizontal: space.sm,
              }}
            >
              <Text selectable style={{ ...type.title3, color: colors.ink, fontVariant: ['tabular-nums'] }}>
                {due.value}
              </Text>
            </View>
          ) : (
            <Text selectable style={{ ...type.title3, color: colors.ink, fontVariant: ['tabular-nums'] }}>
              {due.value}
            </Text>
          )}
        </View>
      </View>

      {/* Pełna szerokość: cały przycisk w zasięgu kciuka, prawa połowa w strefie najłatwiejszej. */}
      <Animated.View
        style={{
          borderRadius: radius.pill,
          borderCurve: 'continuous',
          overflow: 'hidden',
          transform: [{ scale: pressed && !reduced ? 0.97 : 1 }],
          transitionProperty: 'transform',
          transitionDuration: '120ms',
          transitionTimingFunction: PRESS_EASE,
        }}
      >
        <Pressable
          onPress={() => onMarkDone(task.id)}
          onPressIn={() => setPressed(true)}
          onPressOut={() => setPressed(false)}
          pressRetentionOffset={16}
          android_ripple={RIPPLE}
          accessibilityRole="button"
          accessibilityLabel={`Oznacz jako wykonane: ${task.title}`}
          accessibilityHint="Usuwa zadanie z planu serwisowego"
          style={{
            minHeight: touch.min,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: space.sm,
            paddingHorizontal: space.lg,
            borderRadius: radius.pill,
            borderCurve: 'continuous',
            overflow: 'hidden',
            backgroundColor: colors.accentSoft,
          }}
        >
          <Svg width={18} height={18} viewBox="0 0 24 24" accessibilityElementsHidden importantForAccessibility="no">
            <Path
              d="M5 12.5l4.5 4.5L19 7.5"
              stroke={colors.accent}
              strokeWidth={2.6}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </Svg>
          <Text style={{ ...type.callout, color: colors.accent }}>Oznacz jako wykonane</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}
