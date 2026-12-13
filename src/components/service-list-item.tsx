import { Pressable, Text, View } from 'react-native';

import { dueLabel, formatKm } from '@/domain/service';
import type { ScheduledTask } from '@/domain/types';
import { colors } from '@/theme/colors';

type Props = {
  task: ScheduledTask;
  isNext: boolean;
  onMarkDone: (id: string) => void;
};

export function ServiceListItem({ task, isNext, onMarkDone }: Props) {
  const due = dueLabel(task.kmLeft);

  return (
    <View style={{ paddingVertical: 16, gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
        <View style={{ flex: 1, gap: 4 }}>
          <Text selectable style={{ color: colors.ink, fontSize: 17, fontWeight: '600' }}>
            {task.title}
          </Text>
          <Text style={{ color: colors.inkMuted, fontSize: 14, fontVariant: ['tabular-nums'] }}>
            przy {formatKm(task.dueAtKm)} km
          </Text>
        </View>
        <Text
          style={{
            color: due.overdue ? colors.overdue : colors.ink,
            fontSize: 17,
            fontWeight: '700',
            fontVariant: ['tabular-nums'],
          }}
        >
          {due.overdue ? `−${due.value}` : due.value}
        </Text>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Pressable
          onPress={() => onMarkDone(task.id)}
          accessibilityRole="button"
          accessibilityLabel={`Oznacz jako wykonane: ${task.title}`}
          android_ripple={{ color: 'rgba(30, 58, 43, 0.15)', borderless: false }}
          style={({ pressed }) => ({
            minHeight: 48,
            paddingHorizontal: 18,
            justifyContent: 'center',
            borderRadius: 24,
            overflow: 'hidden',
            backgroundColor: colors.accentSoft,
            opacity: pressed ? 0.85 : 1,
          })}
        >
          <Text style={{ color: colors.accent, fontSize: 15, fontWeight: '600' }}>Oznacz jako wykonane</Text>
        </Pressable>
        {isNext && (
          <Text style={{ color: colors.inkMuted, fontSize: 13, fontWeight: '600' }}>Najbliższe</Text>
        )}
      </View>
    </View>
  );
}
