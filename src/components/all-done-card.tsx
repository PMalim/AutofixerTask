import { Pressable, Text, View } from 'react-native';

import { colors } from '@/theme/colors';

type Props = { onReset: () => void };

export function AllDoneCard({ onReset }: Props) {
  return (
    <View
      style={{
        backgroundColor: colors.card,
        borderRadius: 28,
        borderCurve: 'continuous',
        padding: 24,
        gap: 12,
        boxShadow: '0 12px 32px rgba(30, 58, 43, 0.28)',
      }}
    >
      <Text
        style={{
          color: colors.cardInkMuted,
          fontSize: 12,
          fontWeight: '700',
          letterSpacing: 1.4,
          textTransform: 'uppercase',
        }}
      >
        Serwis
      </Text>
      <Text style={{ color: colors.due, fontSize: 34, lineHeight: 40, fontWeight: '800', letterSpacing: -0.8 }}>
        Wszystko na bieżąco
      </Text>
      <Text style={{ color: colors.cardInkMuted, fontSize: 15, lineHeight: 21 }}>
        Żadna czynność nie czeka. Damy znać, gdy zbliży się kolejny termin.
      </Text>
      <Pressable
        onPress={onReset}
        accessibilityRole="button"
        hitSlop={8}
        style={({ pressed }) => ({ minHeight: 48, justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
      >
        <Text style={{ color: colors.cardInk, fontSize: 15, fontWeight: '600', textDecorationLine: 'underline' }}>
          Przywróć dane demo
        </Text>
      </Pressable>
    </View>
  );
}
