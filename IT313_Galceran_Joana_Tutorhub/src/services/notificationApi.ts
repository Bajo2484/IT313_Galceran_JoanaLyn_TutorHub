import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

let reminderChannelId: string | undefined;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function requestReminderPermission() {
  if (Platform.OS === "android") {
    try {
      await Notifications.setNotificationChannelAsync(
        "reminders",
        {
          name: "Session Reminders",
          importance: Notifications.AndroidImportance.HIGH,
        }
      );

      reminderChannelId = "reminders";
    } catch (error) {
      reminderChannelId = undefined;
      console.warn("Using default notification channel:", error);
    }
  }

  const existingPermission =
    await Notifications.getPermissionsAsync();

  if (
    existingPermission.granted ||
    !existingPermission.canAskAgain
  ) {
    return existingPermission;
  }

  return await Notifications.requestPermissionsAsync();
}

export async function scheduleReminder(
  subject: string,
  room: string
) {
  return await Notifications.scheduleNotificationAsync({
    content: {
      title: "TutorHub Reminder",
      body: `${subject} — ${room}`,
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 10,
      repeats: false,
      ...(reminderChannelId
        ? { channelId: reminderChannelId }
        : {}),
    },
  });
}

export async function cancelReminder(
  notificationId: string
) {
  await Notifications.cancelScheduledNotificationAsync(
    notificationId
  );
}