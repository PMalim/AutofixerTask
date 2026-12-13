import * as Haptics from 'expo-haptics';

/**
 * Jedno miejsce na haptykę w aplikacji.
 * Na Androidzie używamy natywnych typów (performAndroidHapticsAsync), które
 * brzmią jak systemowe; na iOS klasyczne impact/notification.
 * W dev każde wywołanie trafia do logu Metro, bo emulator nie wibruje.
 */
function log(name: string) {
  if (__DEV__) console.log(`[haptics] ${name}`);
}

function run(android: Haptics.AndroidHaptics, ios: () => Promise<void>) {
  const p = process.env.EXPO_OS === 'android' ? Haptics.performAndroidHapticsAsync(android) : ios();
  p.catch(() => {});
}

export const haptics = {
  sheetOpen() {
    log('sheet-open');
    run(Haptics.AndroidHaptics.Toggle_On, () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium));
  },
  sheetClose() {
    log('sheet-close');
    run(Haptics.AndroidHaptics.Toggle_Off, () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
  },
  taskDone() {
    log('task-done');
    run(Haptics.AndroidHaptics.Confirm, () =>
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
    );
  },
};
