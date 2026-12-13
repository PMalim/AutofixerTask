import { Text, View } from 'react-native';

import { dueLabel, formatKm } from '@/domain/service';
import type { ScheduledTask } from '@/domain/types';
import { colors } from '@/theme/colors';

type Props = { task: ScheduledTask };

export function NextServiceCard({ task }: Props) {
  const due = dueLabel(task.kmLeft);
  const dueColor = due.overdue ? colors.overdue : colors.due;

  return (
    <View
      accessible
      accessibilityLabel={`Najbliższy serwis: ${task.title}, ${due.prefix} ${due.value}`}
      style={{
        backgroundColor: colors.card,
        borderRadius: 28,
        borderCurve: 'continuous',
        padding: 24,
        gap: 20,
        boxShadow: '0 12px 32px rgba(30, 58, 43, 0.28)',
      }}
    >
      <View style={{ gap: 6 }}>
        <Text
          style={{
            color: colors.cardInkMuted,
            fontSize: 12,
            fontWeight: '700',
            letterSpacing: 1.4,
            textTransform: 'uppercase',
          }}
        >
          Najbliższy serwis
        </Text>
        <Text selectable style={{ color: colors.cardInk, fontSize: 24, fontWeight: '600' }}>
          {task.title}
        </Text>
      </View>

      <View style={{ gap: 2 }}>
        <Text style={{ color: colors.cardInkMuted, fontSize: 16, fontWeight: '500' }}>{due.prefix}</Text>
        <Text
          selectable
          style={{
            color: dueColor,
            fontSize: 56,
            lineHeight: 60,
            fontWeight: '800',
            letterSpacing: -1.5,
            fontVariant: ['tabular-nums'],
          }}
        >
          {due.value}
        </Text>
      </View>

      <View style={{ gap: 10 }}>
        <View style={{ height: 6, borderRadius: 3, backgroundColor: colors.cardTrack, overflow: 'hidden' }}>
          <View style={{ width: `${task.progress * 100}%`, height: '100%', borderRadius: 3, backgroundColor: dueColor }} />
        </View>
        <Text style={{ color: colors.cardInkMuted, fontSize: 13, fontVariant: ['tabular-nums'] }}>
          Termin przy {formatKm(task.dueAtKm)} km · co {formatKm(task.intervalKm)} km
        </Text>
      </View>
    </View>
  );
}
