import { useCallback, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomSheet } from '@/components/bottom-sheet';
import { CarHeroCard } from '@/components/car-hero-card';
import { CarSummary } from '@/components/car-summary';
import { ServiceList } from '@/components/service-list';
import { WeeklyMileageChart } from '@/components/weekly-mileage-chart';
import { car, serviceTasks } from '@/data/car';
import { weeklyMileage } from '@/data/mileage';
import { tips } from '@/data/tips';
import { pickTipIndex } from '@/domain/tips';
import { useServiceTasks } from '@/hooks/use-service-tasks';
import { haptics } from '@/lib/haptics';
import { colors, radius, space, touch, type } from '@/theme/tokens';

/** Wysokość dolnego przycisku + odstęp, żeby lista nie chowała się pod nim. */
const FOOTER_SPACE = touch.min + 8 + space.lg * 2;
/** Treść panelu wjeżdża chwilę po starcie sprężyny. */
const SHEET_CONTENT_ENTER = FadeInDown.duration(260).delay(80);

export function HomeScreen() {
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const { pending, next, markDone, reset } = useServiceTasks(serviceTasks, car.odometerKm);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [tipIndex, setTipIndex] = useState<number | null>(null);
  const lastTipIndex = useRef<number | null>(null);

  const openSheet = useCallback(() => {
    if (sheetOpen) return;
    const nextTip = pickTipIndex(tips.length, lastTipIndex.current);
    lastTipIndex.current = nextTip;
    setTipIndex(nextTip);
    setSheetOpen(true);
    haptics.sheetOpen();
  }, [sheetOpen]);

  const closeSheet = useCallback(() => setSheetOpen(false), []);

  const onMarkDone = useCallback(
    (id: string) => {
      haptics.taskDone();
      markDone(id);
    },
    [markDone],
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        style={{ flex: 1 }}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{
          paddingTop: insets.top + space.xl,
          paddingBottom: insets.bottom + FOOTER_SPACE + space.lg,
          paddingLeft: insets.left + space.xl,
          paddingRight: insets.right + space.xl,
          gap: space.xxl,
        }}
      >
        <CarHeroCard car={car} next={next} remainingCount={pending.length} onReset={reset} />
        <ServiceList tasks={pending} onMarkDone={onMarkDone} />
      </ScrollView>

      {/* Przycisk w strefie kciuka, nad paskiem gestów systemu. */}
      <View
        pointerEvents="box-none"
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          paddingBottom: insets.bottom + space.lg,
          paddingHorizontal: insets.left + space.xl,
          alignItems: 'flex-end',
        }}
      >
        <Pressable
          onPress={openSheet}
          accessibilityRole="button"
          accessibilityLabel="Podsumowanie auta"
          accessibilityHint="Otwiera panel ze zdjęciem, przebiegiem i wskazówką"
          android_ripple={{ color: 'rgba(255, 255, 255, 0.18)' }}
          style={{
            minHeight: touch.min + 8,
            paddingHorizontal: space.xxl,
            justifyContent: 'center',
            borderRadius: radius.pill,
            borderCurve: 'continuous',
            overflow: 'hidden',
            backgroundColor: colors.ink,
            boxShadow: '0 8px 24px rgba(29, 27, 22, 0.28)',
          }}
        >
          <Text style={{ ...type.callout, color: colors.background }}>Podsumowanie auta</Text>
        </Pressable>
      </View>

      {sheetOpen && tipIndex !== null && (
        <BottomSheet
          onCloseStart={haptics.sheetClose}
          onClosed={closeSheet}
          accessibilityLabel="Panel: podsumowanie auta"
        >
          <Animated.View entering={reduceMotion ? undefined : SHEET_CONTENT_ENTER}>
            <CarSummary car={car} tip={tips[tipIndex]}>
              <WeeklyMileageChart data={weeklyMileage} unit="km" />
            </CarSummary>
          </Animated.View>
        </BottomSheet>
      )}
    </View>
  );
}
