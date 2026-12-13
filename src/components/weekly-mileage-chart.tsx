import { useEffect } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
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
import { colors, font, space, type } from '@/theme/tokens';

/** Wykres słupkowy tygodnia: wartość nad słupkiem, dzień pod nim, wyróżniony dzień na czerwono. */
export type WeeklyMileageChartProps = {
  /** 7 dni, od najstarszego do dzisiaj. */
  data: MileageDay[];
  /** Jednostka do etykiet, domyślnie "km". */
  unit?: string;
  /** Indeks wyróżnionego słupka (np. dzisiaj), domyślnie ostatni. */
  highlightIndex?: number;
};

/** Ok. 187 dp na siedem kolumn (szerokość ustala rodzic). */
export const CHART_WIDTH = 187;
const MAX_BAR_HEIGHT = 108;
/** Każdy niezerowy dzień ma widoczny słupek, nawet obok dużego outliera. */
const MIN_BAR_HEIGHT = 4;
const BAR_WIDTH = 13;
const BAR_CORNER = 4;
const ZERO_STUB_HEIGHT = 2;

const GROW_DURATION = 360;
const GROW_STAGGER = 40;

const DAY_NAME: Record<string, string> = {
  pn: 'poniedziałek',
  wt: 'wtorek',
  śr: 'środa',
  cz: 'czwartek',
  pt: 'piątek',
  sb: 'sobota',
  nd: 'niedziela',
};

function safeKm(km: number): number {
  return Number.isFinite(km) && km > 0 ? km : 0;
}

function dayName(label: string): string {
  return DAY_NAME[label.trim().toLowerCase()] ?? label;
}

/** Suma tygodnia odporna na brakujące i ujemne wartości. */
export function weeklyTotal(data: MileageDay[]): number {
  return data.reduce((sum, d) => sum + safeKm(d.km), 0);
}

export function WeeklyMileageChart({ data, unit = 'km', highlightIndex }: WeeklyMileageChartProps) {
  // Etykiety wartości rosną z pismem systemu, więc pole wykresu też.
  const { fontScale } = useWindowDimensions();
  const plotHeight = MAX_BAR_HEIGHT + Math.ceil(type.value.lineHeight * fontScale) + space.xs;
  const values = data.map((d) => safeKm(d.km));
  const max = values.reduce((m, km) => Math.max(m, km), 0);

  const lastIndex = data.length - 1;
  const highlight =
    highlightIndex !== undefined && highlightIndex >= 0 && highlightIndex <= lastIndex
      ? highlightIndex
      : lastIndex;

  // Czytnik dostaje wszystkie dni z kilometrami, nie tylko obraz.
  const accessibilityLabel =
    data.length === 0
      ? 'Brak danych o przebiegu w tym tygodniu'
      : `Przebieg dzienny, kilometry: ${data
          .map((d, i) => `${dayName(d.label)} ${formatKm(values[i])}${i === highlight ? ' (dziś)' : ''}`)
          .join(', ')}`;

  return (
    <View accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel} style={{ gap: space.xs }}>
      <Text style={{ ...type.caption, color: colors.inkMuted, textAlign: 'right' }}>{unit} / dzień</Text>

      <View
        style={{
          height: plotHeight,
          flexDirection: 'row',
          alignItems: 'flex-end',
          borderBottomWidth: StyleSheet.hairlineWidth * 3,
          borderBottomColor: colors.hairline,
        }}
      >
        {values.map((km, i) => {
          // max === 0 (tydzień bez jazdy): same zera, bez dzielenia przez zero.
          const barHeight = km > 0 && max > 0 ? Math.max(MIN_BAR_HEIGHT, Math.round((km / max) * MAX_BAR_HEIGHT)) : 0;
          return <Bar key={`${i}-${data[i].label}`} index={i} km={km} height={barHeight} highlighted={i === highlight} />;
        })}
      </View>

      <View style={{ flexDirection: 'row', paddingTop: space.xs }}>
        {data.map((d, i) => {
          const highlighted = i === highlight;
          return (
            <View key={`${i}-${d.label}`} style={{ flex: 1, alignItems: 'center', gap: 3 }}>
              <Text
                numberOfLines={1}
                style={{
                  ...type.caption,
                  fontFamily: highlighted ? font.bold : font.regular,
                  color: highlighted ? colors.ink : colors.inkMuted,
                }}
              >
                {d.label}
              </Text>
              {highlighted && <View style={{ width: 14, height: 3, borderRadius: 2, backgroundColor: colors.accent }} />}
            </View>
          );
        })}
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

  const corner = Math.min(BAR_CORNER, height / 2);

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: space.xs }}>
      <Animated.Text
        numberOfLines={1}
        style={[
          { ...type.value, color: colors.ink, fontVariant: ['tabular-nums'] },
          labelStyle,
        ]}
      >
        {formatKm(km)}
      </Animated.Text>

      {height > 0 ? (
        <View
          style={{
            width: BAR_WIDTH,
            height,
            overflow: 'hidden',
            borderTopLeftRadius: corner,
            borderTopRightRadius: corner,
            borderCurve: 'continuous',
          }}
        >
          <Animated.View
            style={[{ flex: 1, backgroundColor: highlighted ? colors.accent : colors.ink }, barStyle]}
          />
        </View>
      ) : (
        // Dzień bez jazdy: cienka kreska, żeby kolumna nie wyglądała na brakującą.
        <View
          style={{
            width: BAR_WIDTH,
            height: ZERO_STUB_HEIGHT,
            borderRadius: ZERO_STUB_HEIGHT / 2,
            backgroundColor: colors.hairline,
          }}
        />
      )}
    </View>
  );
}
