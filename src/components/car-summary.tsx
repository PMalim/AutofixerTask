import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { dueLabel, formatKm } from '@/domain/service';
import type { Car, MileageDay, ScheduledTask } from '@/domain/types';
import { colors, gutter, radius, space, touch, type } from '@/theme/tokens';

import { CarThumbnail, THUMB_WIDTH } from './car-thumbnail';
import { LightbulbIcon } from './icons';
import { NextServiceEyebrow, dueSpeech } from './service-card';
import { CHART_WIDTH, WeeklyMileageChart, weeklyTotal } from './weekly-mileage-chart';

/** Treść panelu "Podsumowanie auta" (nagłówek z × rysuje BottomSheet). */
export type CarSummaryProps = {
  car: Car;
  /** Najbliższe zadanie z planu albo null, gdy wszystko wykonane. */
  next: ScheduledTask | null;
  /** Przebieg z ostatnich 7 dni, od najstarszego do dzisiaj. */
  mileage: MileageDay[];
  /** Krótka wskazówka, losowana przez ekran przy każdym otwarciu. */
  tip: string;
  onClose: () => void;
};

const CARD_PAD_LEFT = 16;
const CARD_PAD_RIGHT = 12;
/** Minimalna szerokość kolumny z sumą i autem przy 100% tekstu. */
const TOTAL_MIN_WIDTH = 140;

export function CarSummary({ car, next, mileage, tip, onClose }: CarSummaryProps) {
  const reduceMotion = useReducedMotion();
  const insets = useSafeAreaInsets();
  const { width, fontScale } = useWindowDimensions();
  const total = weeklyTotal(mileage);

  // Za mało miejsca na 7 kolumn obok auta: wykres schodzi pod auto.
  const cardInner = width - insets.left - insets.right - gutter.card * 2 - CARD_PAD_LEFT - CARD_PAD_RIGHT;
  const stacked = cardInner < CHART_WIDTH + TOTAL_MIN_WIDTH * fontScale;

  return (
    <View>
      {/* Auto i przebieg */}
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          columnGap: space.lg,
          rowGap: space.sm,
          paddingHorizontal: gutter.text - gutter.card,
        }}
      >
        <View style={{ gap: space.xs, flexShrink: 1 }}>
          <Text style={{ ...type.title, color: colors.ink }}>
            {car.make} {car.model}
          </Text>
          <Text accessibilityLabel={`Rocznik ${car.year}, ${car.engine}`} style={{ ...type.body, color: colors.inkMuted }}>
            {car.year}
            {' · '}
            {car.engine}
          </Text>
        </View>
        <View
          accessible
          accessibilityLabel={`Przebieg ${formatKm(car.odometerKm)} kilometrów`}
          style={{ gap: space.xs, alignItems: fontScale > 1.3 ? 'flex-start' : 'flex-end' }}
        >
          <Text style={{ ...type.title, color: colors.ink, fontVariant: ['tabular-nums'] }}>
            {formatKm(car.odometerKm)} km
          </Text>
          <Text style={{ ...type.body, color: colors.inkMuted }}>Przebieg</Text>
        </View>
      </View>

      {/* Tydzień: suma i auto po lewej, wykres po prawej */}
      <View
        style={{
          marginTop: space.xxl,
          flexDirection: stacked ? 'column' : 'row',
          gap: stacked ? space.lg : 0,
          paddingTop: space.xl,
          paddingBottom: space.lg,
          paddingLeft: CARD_PAD_LEFT,
          paddingRight: CARD_PAD_RIGHT,
          borderRadius: radius.card,
          borderCurve: 'continuous',
          backgroundColor: colors.background,
        }}
      >
        <View style={{ flex: stacked ? undefined : 1, justifyContent: 'space-between', gap: space.md }}>
          <View accessible accessibilityLabel={`${formatKm(total)} kilometrów w tym tygodniu`} style={{ paddingLeft: space.xs }}>
            <Text style={{ ...type.weekTotal, color: colors.ink, fontVariant: ['tabular-nums'] }}>
              {formatKm(total)} km
            </Text>
            <Text style={{ ...type.caption, color: colors.inkMuted }}>w tym tygodniu</Text>
          </View>
          <View style={{ alignItems: stacked ? 'center' : 'flex-start', marginBottom: stacked ? 0 : space.lg }}>
            <CarThumbnail inDrawer width={stacked ? undefined : Math.min(THUMB_WIDTH.drawer, cardInner - CHART_WIDTH)} />
          </View>
        </View>
        <View style={{ width: stacked ? '100%' : CHART_WIDTH, maxWidth: stacked ? 320 : undefined, alignSelf: 'center' }}>
          <WeeklyMileageChart data={mileage} unit="km" />
        </View>
      </View>

      {/* Najbliższy serwis */}
      <View style={{ marginTop: space.xxxl, paddingHorizontal: gutter.text - gutter.card }}>
        {next ? <NextService task={next} /> : <AllDoneLine />}
      </View>

      {/* Wskazówka */}
      <Animated.View
        key={tip}
        entering={reduceMotion ? undefined : FadeInDown.duration(220)}
        accessible
        accessibilityLabel={`Wskazówka: ${tip}`}
        style={{
          marginTop: space.xxl,
          gap: space.sm,
          paddingVertical: space.pad,
          paddingHorizontal: space.lg + space.xs,
          borderRadius: radius.card,
          borderCurve: 'continuous',
          backgroundColor: colors.background,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
          <LightbulbIcon />
          <Text style={{ ...type.bodyStrong, fontSize: 17, color: colors.ink }}>Wskazówka</Text>
        </View>
        <Text style={{ ...type.body, color: colors.ink }}>{tip}</Text>
      </Animated.View>

      <Pressable
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel="Zamknij"
        accessibilityHint="Zamyka panel podsumowania"
        android_ripple={{ color: 'rgba(255, 255, 255, 0.2)' }}
        style={{
          marginTop: space.xxxl,
          minHeight: Math.max(52, touch.min),
          alignItems: 'center',
          justifyContent: 'center',
          paddingVertical: space.sm,
          borderRadius: radius.bigButton,
          borderCurve: 'continuous',
          overflow: 'hidden',
          backgroundColor: colors.ink,
        }}
      >
        <Text style={{ ...type.bigButton, color: colors.onInk }}>Zamknij</Text>
      </Pressable>
    </View>
  );
}

function NextService({ task }: { task: ScheduledTask }) {
  const due = dueLabel(task.kmLeft);
  return (
    <View
      accessible
      accessibilityLabel={`${due.overdue ? 'Serwis po terminie' : 'Najbliższy serwis'}: ${task.title}, ${dueSpeech(task.kmLeft)}, przy ${formatKm(task.dueAtKm)} kilometrów`}
      style={{ gap: space.sm }}
    >
      <NextServiceEyebrow overdue={due.overdue} />
      <Text style={{ ...type.title, color: colors.ink }}>{task.title}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: space.md }}>
        <Text style={{ ...type.dueStrong, color: due.overdue ? colors.accentInk : colors.ink, fontVariant: ['tabular-nums'] }}>
          {due.prefix} {due.value}
        </Text>
        <Text style={{ ...type.body, color: colors.inkMuted, fontVariant: ['tabular-nums'] }}>
          przy {formatKm(task.dueAtKm)} km
        </Text>
      </View>
    </View>
  );
}

function AllDoneLine() {
  return (
    <View accessible style={{ gap: space.xs }}>
      <Text style={{ ...type.eyebrow, color: colors.inkMuted }}>Plan serwisowy</Text>
      <Text style={{ ...type.title, color: colors.ink }}>Wszystko na bieżąco</Text>
    </View>
  );
}
