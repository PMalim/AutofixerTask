import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { formatKm } from '@/domain/service';
import type { MileageDay } from '@/domain/types';
import { colors, radius, space, type } from '@/theme/tokens';

/** KONTRAKT (nie zmieniać bez uzgodnienia): wykres słupkowy w drawerze. */
export type WeeklyMileageChartProps = {
  /** 7 dni, od najstarszego do dzisiaj. */
  data: MileageDay[];
  /** Jednostka do etykiet, domyślnie "km". */
  unit?: string;
  /** Indeks wyróżnionego słupka (np. dzisiaj), domyślnie ostatni. */
  highlightIndex?: number;
};

/** Wysokość pola wykresu: etykieta wartości + odstęp + słupek. */
const PLOT_HEIGHT = 156;
const VALUE_LABEL_HEIGHT = type.footnote.lineHeight;
const MAX_BAR_HEIGHT = PLOT_HEIGHT - VALUE_LABEL_HEIGHT - space.xs;
/** Każdy niezerowy dzień ma widoczny słupek, nawet obok dużego outliera. */
const MIN_BAR_HEIGHT = 4;
const BAR_MAX_WIDTH = 40;
const ZERO_STUB_HEIGHT = 2;

const GROW_DURATION = 360;
const GROW_STAGGER = 40;

/** "w piątek", "we wtorek" — do etykiety dostępności. */
const DAY_PHRASE: Record<string, string> = {
  pn: 'w poniedziałek',
  wt: 'we wtorek',
  śr: 'w środę',
  cz: 'w czwartek',
  pt: 'w piątek',
  sb: 'w sobotę',
  nd: 'w niedzielę',
};

function safeKm(km: number): number {
  return Number.isFinite(km) && km > 0 ? km : 0;
}

function dayPhrase(label: string): string {
  return DAY_PHRASE[label.trim().toLowerCase()] ?? `(${label})`;
}

export function WeeklyMileageChart({ data, unit = 'km', highlightIndex }: WeeklyMileageChartProps) {
  const values = data.map((d) => safeKm(d.km));
  const total = values.reduce((sum, km) => sum + km, 0);
  const max = values.reduce((m, km) => Math.max(m, km), 0);
  const maxIndex = values.indexOf(max);

  const lastIndex = data.length - 1;
  const highlight =
    highlightIndex !== undefined && highlightIndex >= 0 && highlightIndex <= lastIndex
      ? highlightIndex
      : lastIndex;

  const accessibilityLabel =
    data.length === 0
      ? 'Brak danych o przebiegu w tym tygodniu'
      : [
          `Przebieg w tym tygodniu: ${formatKm(total)} ${unit}`,
          max > 0 ? `najwięcej ${dayPhrase(data[maxIndex].label)} ${formatKm(max)} ${unit}` : null,
          highlight >= 0 && highlight !== maxIndex
            ? `dziś ${formatKm(values[highlight])} ${unit}`
            : null,
        ]
          .filter(Boolean)
          .join(', ');

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      style={{ gap: space.md }}
    >
      {/* Nagłówek: suma tygodnia + jednostka wykresu */}
      <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: space.sm }}>
        <Text style={{ ...type.subhead, color: colors.inkMuted, flexShrink: 1, fontVariant: ['tabular-nums'] }}>
          <Text style={{ ...type.title3, color: colors.ink }}>
            {formatKm(total)} {unit}
          </Text>
          {' w tym tygodniu'}
        </Text>
        <Text style={{ ...type.footnote, color: colors.inkMuted }}>{unit} / dzień</Text>
      </View>

      <View style={{ gap: space.sm }}>
        {/* Słupki */}
        <View
          style={{
            height: PLOT_HEIGHT,
            flexDirection: 'row',
            alignItems: 'flex-end',
            borderBottomWidth: StyleSheet.hairlineWidth * 2,
            borderBottomColor: colors.hairline,
          }}
        >
          {values.map((km, i) => {
            const barHeight =
              km > 0 && max > 0 ? Math.max(MIN_BAR_HEIGHT, Math.round((km / max) * MAX_BAR_HEIGHT)) : 0;
            return (
              <Bar
                key={`${i}-${data[i].label}`}
                index={i}
                km={km}
                height={barHeight}
                highlighted={i === highlight}
              />
            );
          })}
        </View>

        {/* Etykiety dni */}
        <View style={{ flexDirection: 'row' }}>
          {data.map((d, i) => {
            const highlighted = i === highlight;
            return (
              <Text
                key={`${i}-${d.label}`}
                numberOfLines={1}
                style={{
                  ...type.footnote,
                  flex: 1,
                  textAlign: 'center',
                  color: highlighted ? colors.ink : colors.inkMuted,
                  fontWeight: highlighted ? '700' : '400',
                }}
              >
                {d.label}
              </Text>
            );
          })}
        </View>
      </View>
    </View>
  );
}

type BarProps = {
  index: number;
  km: number;
  height: number;
  highlighted: boolean;
};

function Bar({ index, km, height, highlighted }: BarProps) {
  const reducedMotion = useReducedMotion();
  const progress = useSharedValue(reducedMotion ? 1 : 0);

  useEffect(() => {
    if (reducedMotion) {
      progress.set(1);
      return;
    }
    progress.set(0);
    progress.set(
      withDelay(
        index * GROW_STAGGER,
        withTiming(1, {
          duration: GROW_DURATION,
          easing: Easing.out(Easing.cubic),
          reduceMotion: ReduceMotion.System,
        }),
      ),
    );
  }, [index, progress, reducedMotion]);

  // Słupek wysuwa się zza linii bazowej (translateY w przyciętym kontenerze),
  // więc zaokrąglone rogi nie odkształcają się jak przy scaleY.
  const barStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - progress.get()) * height }],
  }));

  const labelStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.get(), [0.5, 1], [0, 1], Extrapolation.CLAMP),
  }));

  const corner = Math.min(radius.sm, height / 2);

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: space.xs }}>
      <Animated.Text
        numberOfLines={1}
        style={[
          {
            ...type.footnote,
            height: VALUE_LABEL_HEIGHT,
            color: highlighted ? colors.ink : colors.inkMuted,
            fontWeight: highlighted ? '700' : '400',
            fontVariant: ['tabular-nums'],
          },
          labelStyle,
        ]}
      >
        {formatKm(km)}
      </Animated.Text>

      {height > 0 ? (
        <View
          style={{
            width: '64%',
            maxWidth: BAR_MAX_WIDTH,
            height,
            overflow: 'hidden',
            borderTopLeftRadius: corner,
            borderTopRightRadius: corner,
            borderCurve: 'continuous',
          }}
        >
          <Animated.View
            style={[
              {
                flex: 1,
                backgroundColor: highlighted ? colors.accent : colors.cardInkMuted,
              },
              barStyle,
            ]}
          />
        </View>
      ) : (
        // Dzień bez jazdy: cienka kreska, żeby kolumna nie wyglądała na brakującą.
        <View
          style={{
            width: '64%',
            maxWidth: BAR_MAX_WIDTH,
            height: ZERO_STUB_HEIGHT,
            borderRadius: ZERO_STUB_HEIGHT / 2,
            backgroundColor: colors.hairline,
          }}
        />
      )}
    </View>
  );
}
