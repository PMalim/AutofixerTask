import { Pressable, Text, View } from 'react-native';
import Animated, { FadeIn, LayoutAnimationConfig } from 'react-native-reanimated';

import { dueLabel, formatKm } from '@/domain/service';
import type { Car, ScheduledTask } from '@/domain/types';
import { colors, radius, shadow, space, touch, type } from '@/theme/tokens';

/** KONTRAKT (nie zmieniać bez uzgodnienia): góra ekranu głównego. */
export type CarHeroCardProps = {
  car: Car;
  /** Najbliższe zadanie albo null, gdy wszystko wykonane ("Wszystko na bieżąco"). */
  next: ScheduledTask | null;
  /** Ile zadań jeszcze czeka (łącznie z `next`). */
  remainingCount: number;
  /** Przywraca dane demo (pokazywane w stanie "Wszystko na bieżąco"). */
  onReset: () => void;
};

/**
 * Zmiana zadania = krótki cross-fade treści karty (sama opacity, więc zostaje też
 * przy ograniczonym ruchu). Pierwsze wejście ekranu bez animacji (LayoutAnimationConfig).
 */
const CONTENT_ENTER = FadeIn.duration(220);

export function CarHeroCard({ car, next, remainingCount, onReset }: CarHeroCardProps) {
  return (
    <View style={{ gap: space.lg }}>
      <CarHeader car={car} />

      <View
        style={{
          backgroundColor: colors.card,
          borderRadius: radius.lg,
          borderCurve: 'continuous',
          boxShadow: shadow.card,
          overflow: 'hidden',
        }}
      >
        <LayoutAnimationConfig skipEntering>
          <Animated.View key={next?.id ?? 'all-done'} entering={CONTENT_ENTER}>
            {next ? (
              <NextTaskContent task={next} othersCount={Math.max(0, remainingCount - 1)} />
            ) : (
              <AllDoneContent onReset={onReset} />
            )}
          </Animated.View>
        </LayoutAnimationConfig>
      </View>
    </View>
  );
}

function CarHeader({ car }: { car: Car }) {
  return (
    <View style={{ gap: space.xs }}>
      <Text style={{ ...type.eyebrow, color: colors.inkMuted }}>Moje auto</Text>
      <Text selectable accessibilityRole="header" style={{ ...type.title1, color: colors.ink }}>
        {car.make} {car.model}
      </Text>
      <Text
        selectable
        accessibilityLabel={`Rocznik ${car.year}, ${car.engine}, przebieg ${formatKm(car.odometerKm)} kilometrów`}
        style={{ ...type.subhead, color: colors.inkMuted, fontVariant: ['tabular-nums'] }}
      >
        {car.year} · {car.engine} · {formatKm(car.odometerKm)} km
      </Text>
    </View>
  );
}

function NextTaskContent({ task, othersCount }: { task: ScheduledTask; othersCount: number }) {
  const due = dueLabel(task.kmLeft);
  const dueColor = due.overdue ? colors.overdue : colors.due;
  // "450 km" -> liczba w rozmiarze display + mniejsza jednostka; "dziś" zostaje w całości.
  const hasUnit = due.value.endsWith(' km');
  const dueNumber = hasUnit ? due.value.slice(0, -3) : due.value;
  const meta = `Termin przy ${formatKm(task.dueAtKm)} km · co ${formatKm(task.intervalKm)} km`;
  const othersText = othersCount > 0 ? `+${othersCount} w planie` : null;

  const a11yLabel = [
    `Najbliższy serwis: ${task.title}`,
    `${due.prefix} ${due.value}`,
    meta,
    othersCount > 0 ? `Kolejne zadania w planie: ${othersCount}` : null,
  ]
    .filter(Boolean)
    .join('. ');

  return (
    <View accessible accessibilityLabel={a11yLabel} style={{ padding: space.xxl, gap: space.xl }}>
      {/* Co: etykieta + nazwa zadania (drugorzędna wobec terminu, ale pierwsza w kolejności czytania). */}
      <View style={{ gap: space.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
          <Text
            style={{
              ...type.eyebrow,
              flex: 1,
              color: due.overdue ? colors.overdue : colors.cardInkMuted,
            }}
          >
            {due.overdue ? 'Serwis po terminie' : 'Najbliższy serwis'}
          </Text>
          {othersText && (
            <View
              style={{
                backgroundColor: colors.cardTrack,
                borderRadius: radius.pill,
                paddingHorizontal: space.md,
                paddingVertical: space.xs,
              }}
            >
              <Text style={{ ...type.footnote, fontWeight: '600', color: colors.cardInkMuted, fontVariant: ['tabular-nums'] }}>
                {othersText}
              </Text>
            </View>
          )}
        </View>
        <Text selectable style={{ ...type.title3, color: colors.cardInk }}>
          {task.title}
        </Text>
      </View>

      {/* Kiedy: bohater karty. */}
      <View>
        <Text style={{ ...type.callout, color: colors.cardInkMuted }}>{due.prefix}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: space.sm }}>
          <Text
            selectable
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.6}
            style={{ ...type.display, flexShrink: 1, color: dueColor, fontVariant: ['tabular-nums'] }}
          >
            {dueNumber}
          </Text>
          {hasUnit && <Text style={{ ...type.title2, fontWeight: '700', color: dueColor }}>km</Text>}
        </View>
      </View>

      {/* Postęp interwału + cicha linia meta. */}
      <View style={{ gap: space.md }}>
        <View
          style={{
            height: 6,
            borderRadius: radius.pill,
            backgroundColor: colors.cardTrack,
            overflow: 'hidden',
          }}
        >
          <View
            style={{
              width: `${Math.round(task.progress * 100)}%`,
              height: '100%',
              borderRadius: radius.pill,
              backgroundColor: dueColor,
            }}
          />
        </View>
        <Text style={{ ...type.footnote, color: colors.cardInkMuted, fontVariant: ['tabular-nums'] }}>{meta}</Text>
      </View>
    </View>
  );
}

function AllDoneContent({ onReset }: { onReset: () => void }) {
  return (
    <View style={{ paddingTop: space.xxl, paddingHorizontal: space.xxl, paddingBottom: space.sm, gap: space.sm }}>
      <View accessible style={{ gap: space.sm }}>
        <Text style={{ ...type.eyebrow, color: colors.cardInkMuted }}>Serwis</Text>
        <Text accessibilityRole="header" style={{ ...type.title1, color: colors.due }}>
          Wszystko na bieżąco
        </Text>
        <Text style={{ ...type.subhead, color: colors.cardInkMuted }}>
          Żadna czynność nie czeka. Damy znać, gdy zbliży się kolejny termin.
        </Text>
      </View>
      <Pressable
        onPress={onReset}
        accessibilityRole="button"
        accessibilityLabel="Przywróć dane demo"
        android_ripple={{ color: colors.cardTrack }}
        style={{
          alignSelf: 'flex-start',
          minHeight: touch.min,
          justifyContent: 'center',
          paddingHorizontal: space.md,
          marginLeft: -space.md,
          borderRadius: radius.sm,
          borderCurve: 'continuous',
          overflow: 'hidden',
        }}
      >
        <Text style={{ ...type.callout, color: colors.cardInk, textDecorationLine: 'underline' }}>
          Przywróć dane demo
        </Text>
      </Pressable>
    </View>
  );
}
