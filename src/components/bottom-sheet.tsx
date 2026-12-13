import { useCallback, useEffect, type ReactNode } from 'react';
import { BackHandler, Pressable, View, useWindowDimensions, type LayoutChangeEvent } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { colors, radius, space } from '@/theme/tokens';

/**
 * Dolny panel (przepis "Bottom sheet you can drag to dismiss" ze skilla expo-animation,
 * przepisany na Gesture Handler 3). Montowany tylko na czas otwarcia:
 * wjeżdża sprężyną po zmierzeniu wysokości, zamyka się gestem, tapnięciem w tło
 * albo przyciskiem wstecz, a po zakończeniu animacji woła `onClosed`.
 */
type Props = {
  children: ReactNode;
  /** Wołane raz, gdy panel zaczyna się zamykać (tu: haptyka zamknięcia). */
  onCloseStart?: () => void;
  /** Wołane po zakończeniu animacji zamknięcia; rodzic odmontowuje panel. */
  onClosed: () => void;
  accessibilityLabel?: string;
};

/** Zapas pod panelem, żeby sprężyste przestrzelenie w górę nie odsłaniało tła. */
const SKIRT = 80;
const OPEN_SPRING = { duration: 450, dampingRatio: 0.78 } as const;
const SETTLE_SPRING = { duration: 300, dampingRatio: 0.85 } as const;

/** Gdzie zatrzymałby się palec przy tej prędkości (projekcja momentum). */
function project(velocity: number, decelerationRate = 0.998) {
  'worklet';
  return ((velocity / 1000) * decelerationRate) / (1 - decelerationRate);
}

/** Opór przy ciągnięciu ponad górną krawędź. */
function rubberband(overshoot: number, dimension: number, constant = 0.55) {
  'worklet';
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}

export function BottomSheet({ children, onCloseStart, onClosed, accessibilityLabel }: Props) {
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();

  // Start poza ekranem; po onLayout znamy prawdziwą wysokość panelu.
  const sheetHeight = useSharedValue(windowHeight);
  const translateY = useSharedValue(windowHeight);
  const dragStart = useSharedValue(0);
  const measured = useSharedValue(false);
  const closing = useSharedValue(false);

  const finishClose = useCallback(() => onClosed(), [onClosed]);
  const startClose = useCallback(() => onCloseStart?.(), [onCloseStart]);

  /** Jedyna ścieżka zamknięcia: gest, tło i "wstecz" przechodzą tędy. */
  const dismiss = useCallback(
    (velocity = 0) => {
      'worklet';
      if (closing.get()) return;
      closing.set(true);
      scheduleOnRN(startClose);
      translateY.set(
        withSpring(
          sheetHeight.get() + SKIRT,
          { duration: 300, dampingRatio: 1, velocity, overshootClamping: true },
          (finished) => {
            if (finished) scheduleOnRN(finishClose);
          },
        ),
      );
    },
    [closing, sheetHeight, translateY, startClose, finishClose],
  );

  const onLayout = useCallback(
    (e: LayoutChangeEvent) => {
      const h = e.nativeEvent.layout.height - SKIRT;
      sheetHeight.set(h);
      if (!measured.get()) {
        measured.set(true);
        translateY.set(h);
        translateY.set(withSpring(0, OPEN_SPRING));
      }
    },
    [measured, sheetHeight, translateY],
  );

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      dismiss();
      return true;
    });
    return () => sub.remove();
  }, [dismiss]);

  const pan = usePanGesture({
    activeOffsetY: [-10, 10],
    onActivate: () => {
      'worklet';
      dragStart.set(translateY.get());
    },
    onUpdate: (e) => {
      'worklet';
      if (closing.get()) return;
      const next = dragStart.get() + e.translationY;
      translateY.set(next >= 0 ? next : rubberband(next, sheetHeight.get()));
    },
    onDeactivate: (e) => {
      'worklet';
      if (closing.get()) return;
      const projected = translateY.get() + project(e.velocityY);
      if (!e.canceled && projected > sheetHeight.get() * 0.4) {
        dismiss(e.velocityY);
      } else {
        // Puszczony w połowie: wraca na miejsce, bez haptyki zamknięcia.
        translateY.set(withSpring(0, { ...SETTLE_SPRING, velocity: e.velocityY }));
      }
    },
  });

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.get() }],
  }));

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateY.get(), [0, sheetHeight.get()], [1, 0], Extrapolation.CLAMP),
  }));

  return (
    <View style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}>
      <Animated.View
        style={[
          { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(20, 24, 18, 0.45)' },
          backdropStyle,
        ]}
      >
        <Pressable
          style={{ flex: 1 }}
          onPress={() => dismiss()}
          accessibilityRole="button"
          accessibilityLabel="Zamknij panel"
        />
      </Animated.View>

      <GestureDetector gesture={pan}>
        <Animated.View
          onLayout={onLayout}
          accessibilityViewIsModal
          accessibilityLabel={accessibilityLabel}
          style={[
            {
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: -SKIRT,
              maxHeight: windowHeight - insets.top - space.lg + SKIRT,
              paddingTop: space.sm,
              paddingBottom: insets.bottom + space.xxl + SKIRT,
              paddingLeft: insets.left + space.xl,
              paddingRight: insets.right + space.xl,
              backgroundColor: colors.surface,
              borderTopLeftRadius: radius.lg,
              borderTopRightRadius: radius.lg,
              borderCurve: 'continuous',
              boxShadow: '0 -8px 32px rgba(29, 27, 22, 0.18)',
            },
            sheetStyle,
          ]}
        >
          <View style={{ alignItems: 'center', paddingVertical: space.sm }}>
            <View style={{ width: 40, height: 5, borderRadius: 3, backgroundColor: colors.hairline }} />
          </View>
          {children}
        </Animated.View>
      </GestureDetector>
    </View>
  );
}
