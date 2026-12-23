export type ReminderPermission = NotificationPermission | "unsupported";

export function describeReminder(opts: {
  hour: number;
  enabled: boolean;
  permission: ReminderPermission;
}): string {
  const hour = ((opts.hour % 24) + 24) % 24;
  const label = formatHour(hour);
  if (!opts.enabled) return `Saved for ${label}. Browser reminder is not on.`;
  if (opts.permission === "unsupported") return `Saved for ${label}. Browser reminders are not available on this device.`;
  if (opts.permission === "denied") return `Saved for ${label}. Notifications are blocked in the browser.`;
  if (opts.permission === "granted") return `Reminder is on for ${label} while this tab is open.`;
  return `Saved for ${label}. Turn on a browser reminder when you want one.`;
}

export function nextReminderDelayMs(hour: number, now = new Date()): number {
  const target = new Date(now);
  target.setHours(hour, 0, 0, 0);
  if (target.getTime() <= now.getTime()) target.setDate(target.getDate() + 1);
  return Math.max(0, target.getTime() - now.getTime());
}

export function formatHour(hour: number): string {
  const h = ((hour % 24) + 24) % 24;
  const suffix = h >= 12 ? "PM" : "AM";
  const twelve = h % 12 === 0 ? 12 : h % 12;
  return `${twelve}:00 ${suffix}`;
}

export function readNotificationPermission(): ReminderPermission {
  if (typeof Notification === "undefined") return "unsupported";
  return Notification.permission;
}
