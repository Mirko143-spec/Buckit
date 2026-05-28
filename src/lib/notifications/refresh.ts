export const NOTIFICATIONS_REFRESH_EVENT = "notifications:refresh";

export function refreshNotifications() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(NOTIFICATIONS_REFRESH_EVENT));
}
