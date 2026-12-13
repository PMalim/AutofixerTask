import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AllDoneCard } from '@/components/all-done-card';
import { NextServiceCard } from '@/components/next-service-card';
import { ServiceListItem } from '@/components/service-list-item';
import { car, serviceTasks } from '@/data/car';
import { formatKm } from '@/domain/service';
import { useServiceTasks } from '@/hooks/use-service-tasks';
import { colors } from '@/theme/colors';

export function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { pending, next, markDone, reset } = useServiceTasks(serviceTasks, car.odometerKm);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{
        paddingTop: insets.top + 20,
        paddingBottom: insets.bottom + 32,
        paddingLeft: insets.left + 20,
        paddingRight: insets.right + 20,
        gap: 24,
      }}
    >
      <View style={{ gap: 4 }}>
        <Text style={{ color: colors.inkMuted, fontSize: 15, fontWeight: '600' }}>Moje auto</Text>
        <Text
          selectable
          accessibilityRole="header"
          style={{ color: colors.ink, fontSize: 34, lineHeight: 40, fontWeight: '800', letterSpacing: -0.8 }}
        >
          {car.make} {car.model}
        </Text>
        <Text style={{ color: colors.inkMuted, fontSize: 15, fontVariant: ['tabular-nums'] }}>
          {car.year} · {car.engine} · {formatKm(car.odometerKm)} km
        </Text>
      </View>

      {next ? <NextServiceCard task={next} /> : <AllDoneCard onReset={reset} />}

      {pending.length > 0 && (
        <View style={{ gap: 4 }}>
          <Text style={{ color: colors.ink, fontSize: 20, fontWeight: '700' }}>Plan serwisowy</Text>
          <View
            style={{
              backgroundColor: colors.surface,
              borderRadius: 20,
              borderCurve: 'continuous',
              paddingHorizontal: 18,
              marginTop: 8,
              boxShadow: '0 1px 2px rgba(29, 27, 22, 0.06)',
            }}
          >
            {pending.map((task, index) => (
              <View
                key={task.id}
                style={index > 0 ? { borderTopWidth: 1, borderTopColor: colors.hairline } : undefined}
              >
                <ServiceListItem task={task} isNext={index === 0} onMarkDone={markDone} />
              </View>
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  );
}
