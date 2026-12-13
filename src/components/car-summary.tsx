import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';

import { formatKm } from '@/domain/service';
import type { Car } from '@/domain/types';
import { colors, radius, space, type } from '@/theme/tokens';

/** Zdjęcie poglądowe (CC0, Wikimedia Commons) — szczegóły w assets/images/CREDITS.md. */
const carPhoto = require('../../assets/images/car-summary.jpg');

/** KONTRAKT (nie zmieniać bez uzgodnienia): treść drawera. */
export type CarSummaryProps = {
  car: Car;
  /** Krótka wskazówka, losowana przez ekran przy każdym otwarciu. */
  tip: string;
  /** Slot między zdjęciem a wskazówką (tu ekran wstawia wykres). */
  children?: ReactNode;
};

export function CarSummary({ car, tip, children }: CarSummaryProps) {
  const reduceMotion = useReducedMotion();
  const carName = `${car.make} ${car.model}`;

  return (
    <View style={{ gap: space.lg }}>
      {/* Nagłówek */}
      <View style={{ gap: space.xs }}>
        <Text style={{ ...type.eyebrow, color: colors.inkMuted }}>Moje auto</Text>
        <Text accessibilityRole="header" style={{ ...type.title2, color: colors.ink }}>
          Podsumowanie auta
        </Text>
        <Text
          style={{ ...type.subhead, color: colors.inkMuted, fontVariant: ['tabular-nums'] }}
          numberOfLines={1}
        >
          {carName} · {car.year} · {formatKm(car.odometerKm)} km
        </Text>
      </View>

      {/* Zdjęcie */}
      <Image
        source={carPhoto}
        accessibilityLabel={`Zdjęcie poglądowe: ${carName}`}
        contentFit="cover"
        contentPosition="center"
        transition={200}
        style={{
          width: '100%',
          aspectRatio: 16 / 9,
          borderRadius: radius.md,
          borderCurve: 'continuous',
          backgroundColor: colors.accentSoft,
        }}
      />

      {/* Slot na wykres */}
      {children}

      {/* Wskazówka */}
      <Animated.View
        key={tip}
        entering={reduceMotion ? undefined : FadeInDown.duration(220)}
        style={{
          gap: space.xs,
          padding: space.lg,
          borderRadius: radius.sm,
          borderCurve: 'continuous',
          backgroundColor: colors.background,
        }}
      >
        <Text style={{ ...type.eyebrow, color: colors.accent }}>Wskazówka</Text>
        <Text selectable style={{ ...type.subhead, color: colors.ink }}>
          {tip}
        </Text>
      </Animated.View>
    </View>
  );
}
