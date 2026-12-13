import { useCallback, useRef, useState, type ComponentRef } from 'react';
import { AccessibilityInfo, Pressable, ScrollView, Text, View } from 'react-native';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomSheet } from '@/components/bottom-sheet';
import { CarHeader } from '@/components/car-header';
import { CarSummary } from '@/components/car-summary';
import { BarsIcon, ChevronUpIcon } from '@/components/icons';
import { ServiceList } from '@/components/service-list';
import { car, serviceTasks } from '@/data/car';
import { weeklyMileage } from '@/data/mileage';
import { tips } from '@/data/tips';
import { pickTipIndex } from '@/domain/tips';
import { useServiceTasks } from '@/hooks/use-service-tasks';
import { haptics } from '@/lib/haptics';
import { colors, gutter, radius, space, type } from '@/theme/tokens';

const SUMMARY_BUTTON_HEIGHT = 60;
const FOOTER_TOP = space.md;
const FOOTER_BOTTOM = space.lg;
/** Treść panelu wjeżdża chwilę po starcie sprężyny. */
const SHEET_CONTENT_ENTER = FadeInDown.duration(260).delay(80);

export function HomeScreen() {
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const { pending, next, markDone, reset } = useServiceTasks(serviceTasks, car.odometerKm);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [tipIndex, setTipIndex] = useState<number | null>(null);
  const lastTipIndex = useRef<number | null>(null);
  const summaryButtonRef = useRef<ComponentRef<typeof View>>(null);
  const [footerHeight, setFooterHeight] = useState(SUMMARY_BUTTON_HEIGHT + FOOTER_TOP + FOOTER_BOTTOM);

  const openSheet = useCallback(() => {
    if (sheetOpen) return;
    const nextTip = pickTipIndex(tips.length, lastTipIndex.current);
    lastTipIndex.current = nextTip;
    setTipIndex(nextTip);
    setSheetOpen(true);
    haptics.sheetOpen();
  }, [sheetOpen]);

  const closeSheet = useCallback(() => {
    setSheetOpen(false);
    // TalkBack: po zamknięciu fokus wraca na przycisk, który otworzył panel.
    setTimeout(() => {
      if (summaryButtonRef.current) AccessibilityInfo.sendAccessibilityEvent(summaryButtonRef.current, 'focus');
    }, 100);
  }, []);

  const onMarkDone = useCallback(
    (id: string) => {
      haptics.taskDone();
      markDone(id);
    },
    [markDone],
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Przy otwartym panelu tło jest ukryte przed czytnikiem ekranu. */}
      <View
        style={{ flex: 1 }}
        importantForAccessibility={sheetOpen ? 'no-hide-descendants' : 'auto'}
        accessibilityElementsHidden={sheetOpen}
      >
        <ScrollView
          style={{ flex: 1 }}
          contentInsetAdjustmentBehavior="automatic"
          contentContainerStyle={{
            paddingTop: insets.top + space.xl,
            // Lista kończy się nad przyklejonym przyciskiem i dolnym insetem.
            paddingBottom: footerHeight + space.lg,
            paddingLeft: insets.left + gutter.card,
            paddingRight: insets.right + gutter.card,
            gap: space.xxxl,
          }}
        >
          <CarHeader car={car} />
          <ServiceList tasks={pending} onMarkDone={onMarkDone} onReset={reset} />
        </ScrollView>

        {/* Tło pod paskiem stanu, żeby przewijana treść nie wchodziła pod zegar i ikony. */}
        <View
          pointerEvents="none"
          style={{ position: 'absolute', top: 0, left: 0, right: 0, height: insets.top, backgroundColor: colors.background }}
        />

        {/* Przycisk w strefie kciuka, nad dolną strefą systemu. */}
        <View
          onLayout={(e) => setFooterHeight(e.nativeEvent.layout.height)}
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            paddingTop: FOOTER_TOP,
            paddingBottom: insets.bottom + FOOTER_BOTTOM,
            paddingLeft: insets.left + gutter.card,
            paddingRight: insets.right + gutter.card,
            backgroundColor: colors.background,
          }}
        >
          <Pressable
            ref={summaryButtonRef}
            onPress={openSheet}
            accessibilityRole="button"
            accessibilityLabel="Podsumowanie auta"
            accessibilityHint="Otwiera panel z przebiegiem, najbliższym serwisem i wskazówką"
            android_ripple={{ color: 'rgba(17, 17, 20, 0.08)' }}
            style={{
              minHeight: SUMMARY_BUTTON_HEIGHT,
              flexDirection: 'row',
              alignItems: 'center',
              gap: space.lg,
              paddingHorizontal: space.xl,
              paddingVertical: space.sm,
              borderRadius: radius.bigButton,
              borderCurve: 'continuous',
              borderWidth: 1,
              borderColor: colors.hairline,
              overflow: 'hidden',
              backgroundColor: colors.surface,
            }}
          >
            <BarsIcon size={22} />
            <Text style={{ ...type.bigButton, color: colors.ink, flex: 1 }}>Podsumowanie auta</Text>
            <ChevronUpIcon />
          </Pressable>
        </View>
      </View>

      {sheetOpen && tipIndex !== null && (
        <BottomSheet title="Podsumowanie auta" onCloseStart={haptics.sheetClose} onClosed={closeSheet}>
          {(close) => (
            <Animated.View entering={reduceMotion ? undefined : SHEET_CONTENT_ENTER}>
              <CarSummary car={car} next={next} mileage={weeklyMileage} tip={tips[tipIndex]} onClose={close} />
            </Animated.View>
          )}
        </BottomSheet>
      )}
    </View>
  );
}
