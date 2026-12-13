import { useCallback, useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import {
  AccessibilityInfo,
  BackHandler,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
  type LayoutChangeEvent,
} from 'react-native';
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

import { colors, gutter, radius, space, touch, type } from '@/theme/tokens';

import { CloseIcon } from './icons';

/**
 * Dolny panel z nagłówkiem (tytuł + ×) i przewijaną treścią. Montowany tylko na czas otwarcia:
 * wjeżdża sprężyną po zmierzeniu wysokości, zamyka się gestem w dół, ×, przyciskiem
 * w treści, tapnięciem w tło albo systemowym Wstecz, a po animacji woła `onClosed`.
 * Przy ograniczonym ruchu animacje Reanimated przeskakują od razu do stanu końcowego.
 */
type Props = {
  title: string;
  /** Treść; `close` zamyka panel tą samą ścieżką co gest (jedna haptyka). */
  children: (close: () => void) => ReactNode;
  /** Wołane raz, gdy panel zaczyna się zamykać (tu: haptyka zamknięcia). */
  onCloseStart?: () => void;
  /** Wołane po zakończeniu animacji zamknięcia; rodzic odmontowuje panel. */
  onClosed: () => void;
};

/** Zapas pod panelem, żeby sprężyste przestrzelenie w górę nie odsłaniało tła. */
const SKIRT = 80;
const OPEN_SPRING = { duration: 450, dampingRatio: 0.82 } as const;
const SETTLE_SPRING = { duration: 300, dampingRatio: 0.85 } as const;
/** Puszczony od połowy drogi w dół (z uwzględnieniem rzutu) zamyka się, wcześniej wraca. */
const DISMISS_FRACTION = 0.5;
const CLOSE_VISUAL = 40;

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

export function BottomSheet({ title, children, onCloseStart, onClosed }: Props) {
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  // Wysokość warstwy panelu (cały ekran). Na Androidzie okno bywa niższe o pasek stanu,
  // więc limit panelu liczymy od zmierzonej warstwy, nie od useWindowDimensions.
  const [layerHeight, setLayerHeight] = useState(windowHeight);
  const titleRef = useRef<ComponentRef<typeof Text>>(null);

  // Treść dłuższa niż panel (duże pismo, niski ekran) przewija się;
  // wtedy panel ciągniemy za nagłówek, żeby gest nie walczył z przewijaniem.
  const [viewportHeight, setViewportHeight] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);
  const scrollable = viewportHeight > 0 && contentHeight > viewportHeight + 1;

  // Start poza ekranem; po onLayout znamy prawdziwą wysokość panelu.
  const sheetHeight = useSharedValue(windowHeight);
  const translateY = useSharedValue(windowHeight);
  const dragStart = useSharedValue(0);
  const measured = useSharedValue(false);
  const closing = useSharedValue(false);

  const finishClose = useCallback(() => onClosed(), [onClosed]);
  const startClose = useCallback(() => onCloseStart?.(), [onCloseStart]);

  /** Jedyna ścieżka zamknięcia: gest, ×, "Zamknij", tło i Wstecz przechodzą tędy. */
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

  const close = useCallback(() => dismiss(), [dismiss]);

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

  // TalkBack: po otwarciu fokus na tytule panelu.
  useEffect(() => {
    const id = setTimeout(() => {
      if (titleRef.current) AccessibilityInfo.sendAccessibilityEvent(titleRef.current, 'focus');
    }, 350);
    return () => clearTimeout(id);
  }, []);

  const onDragStart = () => {
    'worklet';
    dragStart.set(translateY.get());
  };
  const onDrag = (e: { translationY: number }) => {
    'worklet';
    if (closing.get()) return;
    const next = dragStart.get() + e.translationY;
    translateY.set(next >= 0 ? next : rubberband(next, sheetHeight.get()));
  };
  const onDragEnd = (e: { velocityY: number; canceled: boolean }) => {
    'worklet';
    if (closing.get()) return;
    const projected = translateY.get() + project(e.velocityY);
    if (!e.canceled && projected > sheetHeight.get() * DISMISS_FRACTION) {
      dismiss(e.velocityY);
    } else {
      // Puszczony przed połową: wraca na miejsce, bez haptyki zamknięcia.
      translateY.set(withSpring(0, { duration: SETTLE_SPRING.duration, dampingRatio: SETTLE_SPRING.dampingRatio, velocity: e.velocityY }));
    }
  };
  // Ten sam gest na nagłówku (zawsze) i na treści (gdy nie trzeba jej przewijać).
  const headerPan = usePanGesture({
    activeOffsetY: [-10, 10],
    onActivate: onDragStart,
    onUpdate: onDrag,
    onDeactivate: onDragEnd,
  });
  const bodyPan = usePanGesture({
    activeOffsetY: [-10, 10],
    onActivate: onDragStart,
    onUpdate: onDrag,
    onDeactivate: onDragEnd,
  });

  // Treść mierzona niezależnie od okna, w którym jest pokazana: porównanie decyduje o przewijaniu.
  const body = (
    <View
      onLayout={(e) => setContentHeight(e.nativeEvent.layout.height)}
      style={{
        flexShrink: 0,
        paddingTop: space.xl,
        paddingBottom: insets.bottom + space.lg,
        paddingLeft: insets.left + gutter.card,
        paddingRight: insets.right + gutter.card,
      }}
    >
      {children(close)}
    </View>
  );

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.get() }],
  }));

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateY.get(), [0, sheetHeight.get()], [1, 0], Extrapolation.CLAMP),
  }));

  return (
    <View
      onLayout={(e) => setLayerHeight(e.nativeEvent.layout.height)}
      style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
    >
      {/* Tło: tylko dla dotyku; czytnik ma × i "Zamknij". */}
      <Animated.View
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
        style={[
          { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.scrim },
          backdropStyle,
        ]}
      >
        <Pressable style={{ flex: 1 }} onPress={close} />
      </Animated.View>

      <Animated.View
        onLayout={onLayout}
        accessibilityViewIsModal
        style={[
          {
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: -SKIRT,
            maxHeight: layerHeight - insets.top - space.sm + SKIRT,
            paddingBottom: SKIRT,
            backgroundColor: colors.surface,
            borderTopLeftRadius: radius.sheet,
            borderTopRightRadius: radius.sheet,
            borderCurve: 'continuous',
            boxShadow: '0 -8px 32px rgba(17, 17, 20, 0.16)',
          },
          sheetStyle,
        ]}
      >
        {/* Nagłówek: uchwyt, tytuł i ×. Zawsze można za niego pociągnąć. */}
        <GestureDetector gesture={headerPan}>
          <View
            style={{
              paddingLeft: insets.left + gutter.text,
              paddingRight: insets.right + gutter.text - (touch.min - CLOSE_VISUAL) / 2,
            }}
          >
            <View style={{ alignItems: 'center', paddingTop: space.md, paddingBottom: space.sm }}>
              <View style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: colors.hairline }} />
            </View>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: space.md,
                paddingTop: space.sm,
                paddingBottom: space.md,
              }}
            >
              <Text ref={titleRef} accessibilityRole="header" style={{ ...type.sheetTitle, color: colors.ink, flex: 1 }}>
                {title}
              </Text>
              <Pressable
                onPress={close}
                accessibilityRole="button"
                accessibilityLabel="Zamknij panel"
                style={{ width: touch.min, height: touch.min, alignItems: 'center', justifyContent: 'center' }}
              >
                {({ pressed }) => (
                  <View
                    style={{
                      width: CLOSE_VISUAL,
                      height: CLOSE_VISUAL,
                      borderRadius: CLOSE_VISUAL / 2,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: colors.fill,
                      opacity: pressed ? 0.7 : 1,
                    }}
                  >
                    <CloseIcon size={22} />
                  </View>
                )}
              </Pressable>
            </View>
            <View
              style={{
                height: 1,
                backgroundColor: colors.hairline,
                marginRight: (touch.min - CLOSE_VISUAL) / 2,
              }}
            />
          </View>
        </GestureDetector>

        {scrollable ? (
          // Treść dłuższa niż panel: przewijanie, a panel ciągniemy za nagłówek.
          <ScrollView
            style={{ flexGrow: 0, flexShrink: 1 }}
            onLayout={(e) => setViewportHeight(e.nativeEvent.layout.height)}
          >
            {body}
          </ScrollView>
        ) : (
          // Treść się mieści: cały panel można pociągnąć w dół.
          <GestureDetector gesture={bodyPan}>
            <View
              style={{ flexShrink: 1, overflow: 'hidden' }}
              onLayout={(e) => setViewportHeight(e.nativeEvent.layout.height)}
            >
              {body}
            </View>
          </GestureDetector>
        )}
      </Animated.View>
    </View>
  );
}
