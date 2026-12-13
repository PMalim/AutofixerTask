import { Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { formatKm } from '@/domain/service';
import type { Car } from '@/domain/types';
import { colors, gutter, space, type } from '@/theme/tokens';

import { CarThumbnail } from './car-thumbnail';
import { GaugeIcon } from './icons';

/** Ile miniatura może wejść pod tekst (przezroczysty margines renderu). */
const THUMB_OVERLAP = 24;
const THUMB_WIDTH = 224;
/** Minimalna szerokość kolumny z danymi auta przy 100% tekstu. */
const DATA_MIN_WIDTH = 130;

/** Nagłówek ekranu: "Moje auto", dane auta po lewej, miniatura po prawej (na wąskim ekranie pod danymi). */
export function CarHeader({ car }: { car: Car }) {
  const insets = useSafeAreaInsets();
  const { width, fontScale } = useWindowDimensions();
  const available = width - insets.left - insets.right - gutter.text * 2;
  const stacked = available - (THUMB_WIDTH - THUMB_OVERLAP) < DATA_MIN_WIDTH * fontScale;

  return (
    <View style={{ paddingHorizontal: gutter.text - gutter.card, gap: space.lg }}>
      <Text accessibilityRole="header" style={{ ...type.largeTitle, color: colors.ink }}>
        Moje auto
      </Text>

      <View
        style={{
          flexDirection: stacked ? 'column' : 'row',
          alignItems: stacked ? 'stretch' : 'center',
          gap: stacked ? space.sm : 0,
        }}
      >
        <View style={{ flex: stacked ? undefined : 1, gap: space.xs, zIndex: 1 }}>
          <Text selectable style={{ ...type.title, color: colors.ink }}>
            {car.make} {car.model}
          </Text>
          <Text
            accessibilityLabel={`Rocznik ${car.year}, ${car.engine}`}
            style={{ ...type.body, color: colors.inkMuted }}
          >
            {car.year}
            {' · '}
            {car.engine}
          </Text>
          <View
            accessible
            accessibilityLabel={`Przebieg ${formatKm(car.odometerKm)} kilometrów`}
            style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, marginTop: space.md }}
          >
            <GaugeIcon />
            <Text style={{ ...type.odometer, color: colors.ink, fontVariant: ['tabular-nums'], flexShrink: 1 }}>
              {formatKm(car.odometerKm)} km
            </Text>
          </View>
        </View>

        <View
          style={
            stacked
              ? { alignItems: 'center' }
              : { width: THUMB_WIDTH, marginLeft: -THUMB_OVERLAP, flexShrink: 0 }
          }
        >
          <CarThumbnail />
        </View>
      </View>
    </View>
  );
}
